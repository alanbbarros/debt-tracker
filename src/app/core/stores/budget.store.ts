import { computed, Injectable, signal } from '@angular/core';
import { AppStateRepository } from '../data-access/app-state.repository';
import {
  BudgetMonth,
  CategoryPlan,
  CategoryType,
  MonthId,
  MonthlyIncomePlan,
  RecurringExpenseRule
} from '../models/app.models';
import { monthFromIsoDate, shiftMonth } from '../utils/date.utils';
import { committedPercent, roundCurrency, sum, uid } from '../utils/finance.utils';

interface SetupIncomeInput {
  label: string;
  amount: number;
  day: number;
}

interface SetupCategoryInput {
  name: string;
  type: CategoryType;
  limitAmount: number;
}

interface SetupFixedExpenseInput {
  label: string;
  amount: number;
  day: number;
  categoryName: string;
}

interface SetupMonthInput {
  monthId: MonthId;
  carryoverFromPreviousMonth: number;
  incomes: SetupIncomeInput[];
  categories: SetupCategoryInput[];
  fixedExpenses: SetupFixedExpenseInput[];
}

@Injectable({ providedIn: 'root' })
export class BudgetStore {
  readonly months = computed(() => this.repository.state().months);
  readonly categories = computed(() => this.repository.state().categories);
  readonly incomePlans = computed(() => this.repository.state().incomePlans);
  readonly recurringRules = computed(() => this.repository.state().recurringRules);

  private readonly activeMonthSignal = signal<MonthId | null>(null);
  readonly activeMonth = this.activeMonthSignal.asReadonly();

  constructor(private readonly repository: AppStateRepository) {}

  hasData(): boolean {
    return this.months().length > 0;
  }

  setActiveMonth(monthId: MonthId): void {
    this.activeMonthSignal.set(monthId);
  }

  getPreferredMonthId(fallback: MonthId): MonthId {
    const latest = this.months().at(-1);
    return latest?.id ?? fallback;
  }

  setupInitialMonth(input: SetupMonthInput): void {
    const month = this.buildMonth(input.monthId, input.carryoverFromPreviousMonth, input.incomes, input.categories);
    const categories = input.categories.map((category) => this.buildCategory(input.monthId, category));
    const categoryByName = new Map(categories.map((item) => [item.name, item]));

    const incomePlans = input.incomes.map((income) => this.buildIncomePlan(input.monthId, income));
    const recurringRules = input.fixedExpenses
      .map((fixedExpense) => {
        const category = categoryByName.get(fixedExpense.categoryName);
        if (!category) {
          return null;
        }
        return this.buildRecurringRule(input.monthId, { ...fixedExpense, categoryId: category.id });
      })
      .filter((rule): rule is RecurringExpenseRule => !!rule);

    this.repository.setState({
      months: [month],
      categories,
      transactions: [],
      incomePlans,
      recurringRules
    });

    this.setActiveMonth(input.monthId);
    this.recalculateMonth(input.monthId);
  }

  ensureMonth(monthId: MonthId): void {
    if (this.findMonth(monthId)) {
      return;
    }

    const previousMonthId = shiftMonth(monthId, -1);
    const previousMonth = this.findMonth(previousMonthId);
    const previousCategories = this.categoriesForMonth(previousMonthId);
    const previousIncomePlans = this.incomePlansForMonth(previousMonthId);
    const previousRecurringRules = this.recurringRulesForMonth(previousMonthId);

    const clonedCategories = previousCategories.map((category) =>
      this.buildCategory(monthId, {
        name: category.name,
        type: category.type,
        limitAmount: category.limitAmount
      })
    );

    const categoryByName = new Map(clonedCategories.map((category) => [category.name, category.id]));
    const clonedIncomePlans = previousIncomePlans.map((income) =>
      this.buildIncomePlan(monthId, { label: income.label, amount: income.amount, day: income.day })
    );

    const clonedRecurringRules = previousRecurringRules.flatMap((rule) => {
      const categoryName = this.categories().find((category) => category.id === rule.categoryId)?.name;
      const categoryId = categoryName ? categoryByName.get(categoryName) : undefined;
      if (!categoryId) {
        return [];
      }

      return [
        this.buildRecurringRule(monthId, {
          label: rule.label,
          amount: rule.amount,
          day: rule.day,
          categoryId
        })
      ];
    });

    const month = this.buildMonth(
      monthId,
      previousMonth?.projectedEndBalance ?? 0,
      clonedIncomePlans.map((income) => ({ label: income.label, amount: income.amount, day: income.day })),
      clonedCategories.map((category) => ({
        name: category.name,
        type: category.type,
        limitAmount: category.limitAmount
      }))
    );

    this.repository.updateState((draft) => {
      draft.months.push(month);
      draft.categories.push(...clonedCategories);
      draft.incomePlans.push(...clonedIncomePlans);
      draft.recurringRules.push(...clonedRecurringRules);
    });

    this.recalculateMonth(monthId);
  }

  categoriesForMonth(monthId: MonthId): CategoryPlan[] {
    return this.categories().filter((category) => category.monthId === monthId);
  }

  incomePlansForMonth(monthId: MonthId): MonthlyIncomePlan[] {
    return this.incomePlans().filter((income) => income.monthId === monthId);
  }

  recurringRulesForMonth(monthId: MonthId): RecurringExpenseRule[] {
    return this.recurringRules().filter((rule) => rule.monthId === monthId);
  }

  monthSummary(monthId: MonthId): BudgetMonth {
    const month = this.findMonth(monthId);
    if (!month) {
      this.ensureMonth(monthId);
      return this.findMonth(monthId)!;
    }
    return month;
  }

  addCategory(monthId: MonthId, payload: SetupCategoryInput): void {
    this.repository.updateState((draft) => {
      draft.categories.push(this.buildCategory(monthId, payload));
    });
    this.recalculateMonth(monthId);
  }

  updateCategory(categoryId: string, payload: Partial<Pick<CategoryPlan, 'name' | 'type' | 'limitAmount'>>): void {
    let targetMonthId: MonthId | null = null;

    this.repository.updateState((draft) => {
      draft.categories = draft.categories.map((category) => {
        if (category.id !== categoryId) {
          return category;
        }

        targetMonthId = category.monthId;
        return {
          ...category,
          name: payload.name ?? category.name,
          type: payload.type ?? category.type,
          limitAmount: payload.limitAmount ?? category.limitAmount
        };
      });
    });

    if (targetMonthId) {
      this.recalculateMonth(targetMonthId);
    }
  }

  removeCategory(categoryId: string): void {
    const category = this.categories().find((item) => item.id === categoryId);
    if (!category) {
      return;
    }

    const hasTransactions = this.repository.state().transactions.some((transaction) => transaction.categoryId === categoryId);
    if (hasTransactions) {
      throw new Error('A categoria possui transações e não pode ser removida.');
    }

    this.repository.updateState((draft) => {
      draft.categories = draft.categories.filter((item) => item.id !== categoryId);
      draft.recurringRules = draft.recurringRules.filter((rule) => rule.categoryId !== categoryId);
    });

    this.recalculateMonth(category.monthId);
  }

  recalculateMonth(monthId: MonthId): void {
    this.repository.updateState((draft) => {
      const monthIndex = draft.months.findIndex((month) => month.id === monthId);
      if (monthIndex < 0) {
        return;
      }

      const month = draft.months[monthIndex];
      const categories = draft.categories.filter((category) => category.monthId === monthId);
      const transactions = draft.transactions.filter((transaction) => transaction.monthId === monthId);

      const expenseByCategory = new Map<string, number>();
      let manualIncome = 0;

      transactions.forEach((transaction) => {
        if (transaction.amount < 0) {
          const current = expenseByCategory.get(transaction.categoryId) ?? 0;
          expenseByCategory.set(transaction.categoryId, current + Math.abs(transaction.amount));
        } else if (transaction.amount > 0 && transaction.source === 'manual') {
          manualIncome += transaction.amount;
        }
      });

      draft.categories = draft.categories.map((category) => {
        if (category.monthId !== monthId) {
          return category;
        }

        const spentAmount = roundCurrency(expenseByCategory.get(category.id) ?? 0);
        return {
          ...category,
          spentAmount,
          committedPercent: committedPercent(category.limitAmount, spentAmount)
        };
      });

      const plannedIncome = sum(draft.incomePlans.filter((income) => income.monthId === monthId).map((income) => income.amount));
      const plannedCategoryTotal = sum(categories.map((category) => category.limitAmount));
      const totalSpent = sum(Array.from(expenseByCategory.values()));
      const projectedEndBalance = roundCurrency(month.carryoverFromPreviousMonth + plannedIncome + manualIncome - totalSpent);

      draft.months[monthIndex] = {
        ...month,
        plannedIncome,
        plannedCategoryTotal,
        projectedEndBalance
      };
    });
  }

  closeMonth(monthId: MonthId): MonthId {
    this.recalculateMonth(monthId);
    const month = this.findMonth(monthId);
    if (!month) {
      throw new Error('Mês não encontrado para fechamento.');
    }

    const nextMonthId = shiftMonth(monthId, 1);
    this.ensureMonth(nextMonthId);

    this.repository.updateState((draft) => {
      draft.months = draft.months.map((item) =>
        item.id === monthId
          ? { ...item, status: 'closed' }
          : item.id === nextMonthId
            ? { ...item, carryoverFromPreviousMonth: month.projectedEndBalance }
            : item
      );
    });

    this.recalculateMonth(nextMonthId);
    return nextMonthId;
  }

  private findMonth(monthId: MonthId): BudgetMonth | undefined {
    return this.months().find((month) => month.id === monthId);
  }

  private buildMonth(
    monthId: MonthId,
    carryover: number,
    incomes: SetupIncomeInput[],
    categories: SetupCategoryInput[]
  ): BudgetMonth {
    const plannedIncome = sum(incomes.map((income) => income.amount));
    const plannedCategoryTotal = sum(categories.map((category) => category.limitAmount));

    return {
      id: monthId,
      plannedIncome,
      carryoverFromPreviousMonth: roundCurrency(carryover),
      plannedCategoryTotal,
      projectedEndBalance: roundCurrency(carryover + plannedIncome - plannedCategoryTotal),
      status: 'open'
    };
  }

  private buildCategory(
    monthId: MonthId,
    category: { name: string; type: CategoryType; limitAmount: number }
  ): CategoryPlan {
    return {
      id: uid('cat'),
      monthId,
      name: category.name.trim(),
      type: category.type,
      limitAmount: roundCurrency(category.limitAmount),
      spentAmount: 0,
      committedPercent: 0
    };
  }

  private buildIncomePlan(monthId: MonthId, income: SetupIncomeInput): MonthlyIncomePlan {
    return {
      id: uid('inc'),
      monthId,
      label: income.label.trim(),
      amount: roundCurrency(income.amount),
      day: Math.max(1, Math.min(31, Math.floor(income.day)))
    };
  }

  private buildRecurringRule(
    monthId: MonthId,
    input: { label: string; amount: number; day: number; categoryId: string }
  ): RecurringExpenseRule {
    return {
      id: uid('rec'),
      monthId,
      label: input.label.trim(),
      amount: roundCurrency(input.amount),
      day: Math.max(1, Math.min(31, Math.floor(input.day))),
      categoryId: input.categoryId
    };
  }
}

export type { SetupMonthInput, SetupCategoryInput, SetupFixedExpenseInput, SetupIncomeInput };
