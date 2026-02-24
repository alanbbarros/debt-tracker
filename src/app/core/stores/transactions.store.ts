import { computed, Injectable } from '@angular/core';
import { AppStateRepository } from '../data-access/app-state.repository';
import { BudgetStore } from './budget.store';
import { INCOME_CATEGORY_ID, MonthId, QuickEntryInput, TransactionEntry } from '../models/app.models';
import { dateInMonth, monthFromIsoDate, shiftMonth } from '../utils/date.utils';
import { roundCurrency, splitInstallments, uid } from '../utils/finance.utils';

type EditScope = 'single' | 'series';

@Injectable({ providedIn: 'root' })
export class TransactionsStore {
  readonly transactions = computed(() => this.repository.state().transactions);

  constructor(
    private readonly repository: AppStateRepository,
    private readonly budgetStore: BudgetStore
  ) {}

  listByMonth(monthId: MonthId): TransactionEntry[] {
    return this.transactions()
      .filter((transaction) => transaction.monthId === monthId)
      .sort((a, b) => `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`));
  }

  bootstrapMonth(monthId: MonthId): void {
    this.budgetStore.ensureMonth(monthId);
    const rules = this.budgetStore.recurringRulesForMonth(monthId);
    if (!rules.length) {
      return;
    }

    this.repository.updateState((draft) => {
      rules.forEach((rule) => {
        const date = dateInMonth(monthId, rule.day);
        const alreadyExists = draft.transactions.some(
          (transaction) => transaction.recurrenceId === rule.id && transaction.date === date && transaction.monthId === monthId
        );

        if (!alreadyExists) {
          draft.transactions.push({
            id: uid('tx'),
            monthId,
            date,
            amount: roundCurrency(-Math.abs(rule.amount)),
            categoryId: rule.categoryId,
            description: rule.label,
            source: 'recurrence',
            recurrenceId: rule.id
          });
        }
      });
    });

    this.budgetStore.recalculateMonth(monthId);
  }

  addQuickEntry(input: QuickEntryInput): void {
    this.budgetStore.ensureMonth(input.monthId);
    this.repository.updateState((draft) => {
      draft.transactions.push({
        id: uid('tx'),
        monthId: input.monthId,
        date: input.date,
        amount: roundCurrency(input.amount),
        categoryId: input.amount > 0 ? INCOME_CATEGORY_ID : input.categoryId,
        description: input.description?.trim() || undefined,
        source: input.source ?? 'manual'
      });
    });
    this.budgetStore.recalculateMonth(input.monthId);
  }

  addRecurringExpense(payload: {
    monthId: MonthId;
    label: string;
    amount: number;
    day: number;
    categoryId: string;
  }): void {
    this.budgetStore.ensureMonth(payload.monthId);
    const ruleId = uid('rec');

    this.repository.updateState((draft) => {
      draft.recurringRules.push({
        id: ruleId,
        monthId: payload.monthId,
        label: payload.label.trim(),
        amount: roundCurrency(Math.abs(payload.amount)),
        day: Math.max(1, Math.min(31, Math.floor(payload.day))),
        categoryId: payload.categoryId
      });
    });

    this.bootstrapMonth(payload.monthId);
  }

  addInstallments(payload: {
    total: number;
    count: number;
    startDate: string;
    categoryId: string;
    description?: string;
  }): void {
    const installments = splitInstallments(Math.abs(payload.total), payload.count);
    const startMonth = monthFromIsoDate(payload.startDate);
    const day = Number(payload.startDate.split('-')[2]);
    const groupId = uid('inst');
    const targetMonths = installments.map((_, index) => shiftMonth(startMonth, index));
    targetMonths.forEach((monthId) => this.budgetStore.ensureMonth(monthId));

    this.repository.updateState((draft) => {
      installments.forEach((amount, index) => {
        const targetMonth = shiftMonth(startMonth, index);
        const date = dateInMonth(targetMonth, day);
        draft.transactions.push({
          id: uid('tx'),
          monthId: targetMonth,
          date,
          amount: roundCurrency(-amount),
          categoryId: payload.categoryId,
          description: payload.description?.trim() || `Parcela ${index + 1}/${payload.count}`,
          source: 'installment',
          installmentGroupId: groupId
        });
      });
    });

    installments.forEach((_, index) => {
      const targetMonth = shiftMonth(startMonth, index);
      this.budgetStore.recalculateMonth(targetMonth);
    });
  }

  editTransaction(
    transactionId: string,
    patch: Partial<Pick<TransactionEntry, 'date' | 'amount' | 'categoryId' | 'description'>>,
    scope: EditScope = 'single'
  ): void {
    const target = this.transactions().find((transaction) => transaction.id === transactionId);
    if (!target) {
      return;
    }

    const affectedMonths = new Set<MonthId>([target.monthId]);
    this.repository.updateState((draft) => {
      draft.transactions = draft.transactions.map((transaction) => {
        const appliesToSeries = scope === 'series' && !!target.recurrenceId && transaction.recurrenceId === target.recurrenceId;
        const appliesToSingle = transaction.id === transactionId;
        if (!appliesToSeries && !appliesToSingle) {
          return transaction;
        }

        const nextMonthId = transaction.monthId;
        const targetDay = patch.date ? Number(patch.date.split('-')[2]) : Number(transaction.date.split('-')[2]);
        const nextDate = patch.date
          ? scope === 'series'
            ? dateInMonth(nextMonthId, targetDay)
            : patch.date
          : transaction.date;

        const nextAmount =
          patch.amount === undefined
            ? transaction.amount
            : transaction.amount < 0
              ? -Math.abs(patch.amount)
              : Math.abs(patch.amount);

        affectedMonths.add(nextMonthId);

        return {
          ...transaction,
          date: nextDate,
          amount: roundCurrency(nextAmount),
          categoryId: patch.categoryId ?? transaction.categoryId,
          description: patch.description?.trim() || transaction.description
        };
      });
    });

    affectedMonths.forEach((month) => this.budgetStore.recalculateMonth(month));
  }

  deleteTransaction(transactionId: string, scope: EditScope = 'single'): void {
    const target = this.transactions().find((transaction) => transaction.id === transactionId);
    if (!target) {
      return;
    }

    const affectedMonths = new Set<MonthId>();
    this.repository.updateState((draft) => {
      draft.transactions = draft.transactions.filter((transaction) => {
        const removeSeries = scope === 'series' && !!target.recurrenceId && transaction.recurrenceId === target.recurrenceId;
        const removeSingle = transaction.id === transactionId;
        if (removeSeries || removeSingle) {
          affectedMonths.add(transaction.monthId);
          return false;
        }
        return true;
      });
    });

    affectedMonths.forEach((month) => this.budgetStore.recalculateMonth(month));
  }
}
