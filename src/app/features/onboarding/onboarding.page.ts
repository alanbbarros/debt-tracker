import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CategoryType, MonthId } from '../../core/models/app.models';
import { BudgetStore } from '../../core/stores/budget.store';
import { TransactionsStore } from '../../core/stores/transactions.store';
import { getCurrentMonthId } from '../../core/utils/date.utils';

interface IncomeDraft {
  label: string;
  amount: number;
  day: number;
}

interface CategoryDraft {
  name: string;
  type: CategoryType;
  limitAmount: number;
}

interface FixedExpenseDraft {
  label: string;
  amount: number;
  day: number;
  categoryName: string;
}

@Component({
  selector: 'app-onboarding-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './onboarding.page.html',
  styleUrl: './onboarding.page.scss'
})
export class OnboardingPage {
  private readonly router = inject(Router);
  private readonly budgetStore = inject(BudgetStore);
  private readonly transactionsStore = inject(TransactionsStore);

  protected step = 1;
  protected monthId = getCurrentMonthId();
  protected carryoverFromPreviousMonth = 0;
  protected incomes: IncomeDraft[] = [{ label: 'Salário', amount: 0, day: 5 }];
  protected categories: CategoryDraft[] = [
    { name: 'Gastos fixos', type: 'fixed', limitAmount: 0 },
    { name: 'Comida', type: 'variable', limitAmount: 0 },
    { name: 'Lazer', type: 'variable', limitAmount: 0 },
    { name: 'Poupança', type: 'savings', limitAmount: 0 },
    { name: 'Dívidas', type: 'debt', limitAmount: 0 }
  ];
  protected fixedExpenses: FixedExpenseDraft[] = [{ label: 'Aluguel', amount: 0, day: 10, categoryName: 'Gastos fixos' }];

  protected readonly categoryTypes: CategoryType[] = ['fixed', 'variable', 'savings', 'debt'];

  protected get incomeTotal(): number {
    return this.incomes.reduce((acc, income) => acc + (Number(income.amount) || 0), 0);
  }

  protected get categoryTotal(): number {
    return this.categories.reduce((acc, category) => acc + (Number(category.limitAmount) || 0), 0);
  }

  protected addIncome(): void {
    this.incomes.push({ label: '', amount: 0, day: 5 });
  }

  protected removeIncome(index: number): void {
    this.incomes.splice(index, 1);
  }

  protected addCategory(): void {
    this.categories.push({ name: '', type: 'variable', limitAmount: 0 });
  }

  protected removeCategory(index: number): void {
    this.categories.splice(index, 1);
  }

  protected addFixedExpense(): void {
    this.fixedExpenses.push({
      label: '',
      amount: 0,
      day: 10,
      categoryName: this.categories[0]?.name || ''
    });
  }

  protected removeFixedExpense(index: number): void {
    this.fixedExpenses.splice(index, 1);
  }

  protected nextStep(): void {
    if (!this.validateStep()) {
      return;
    }
    this.step = Math.min(5, this.step + 1);
  }

  protected previousStep(): void {
    this.step = Math.max(1, this.step - 1);
  }

  protected finishSetup(): void {
    if (!this.validateStep()) {
      return;
    }

    const monthId = this.monthId as MonthId;
    this.budgetStore.setupInitialMonth({
      monthId,
      carryoverFromPreviousMonth: Number(this.carryoverFromPreviousMonth) || 0,
      incomes: this.incomes
        .filter((income) => income.label.trim() && Number(income.amount) > 0)
        .map((income) => ({
          label: income.label.trim(),
          amount: Number(income.amount),
          day: Number(income.day)
        })),
      categories: this.categories
        .filter((category) => category.name.trim() && Number(category.limitAmount) >= 0)
        .map((category) => ({
          name: category.name.trim(),
          type: category.type,
          limitAmount: Number(category.limitAmount)
        })),
      fixedExpenses: this.fixedExpenses
        .filter((item) => item.label.trim() && Number(item.amount) > 0 && item.categoryName.trim())
        .map((item) => ({
          label: item.label.trim(),
          amount: Number(item.amount),
          day: Number(item.day),
          categoryName: item.categoryName
        }))
    });

    this.transactionsStore.bootstrapMonth(monthId);
    this.router.navigateByUrl(`/dashboard/${monthId}`);
  }

  private validateStep(): boolean {
    if (this.step === 1) {
      return !!this.monthId;
    }

    if (this.step === 2) {
      return this.incomes.some((income) => income.label.trim() && Number(income.amount) > 0);
    }

    if (this.step === 3) {
      return this.categories.some((category) => category.name.trim());
    }

    return true;
  }
}
