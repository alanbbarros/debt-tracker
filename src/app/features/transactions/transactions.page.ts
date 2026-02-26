import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BudgetStore } from '../../core/stores/budget.store';
import { TransactionsStore } from '../../core/stores/transactions.store';
import { INCOME_CATEGORY_ID, MonthId, TransactionEntry } from '../../core/models/app.models';
import { getCurrentMonthId, todayIso, toMonthLabel } from '../../core/utils/date.utils';

type EntryMode = 'single' | 'recurring' | 'installment';
type EditScope = 'single' | 'series';

@Component({
  selector: 'app-transactions-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transactions.page.html',
  styleUrl: './transactions.page.scss'
})
export class TransactionsPage {
  private readonly budgetStore = inject(BudgetStore);
  private readonly transactionsStore = inject(TransactionsStore);

  protected readonly selectedMonth = signal<MonthId>(this.budgetStore.getPreferredMonthId(getCurrentMonthId()));
  protected readonly monthLabel = computed(() => toMonthLabel(this.selectedMonth()));
  protected readonly categories = computed(() => this.budgetStore.categoriesForMonth(this.selectedMonth()));
  protected readonly categoryMap = computed(() =>
    new Map(this.categories().map((category) => [category.id, category.name]))
  );
  protected readonly transactions = computed(() => this.transactionsStore.listByMonth(this.selectedMonth()));

  protected mode: EntryMode = 'single';
  protected singleEntry = {
    type: 'expense' as 'expense' | 'income',
    amount: 0,
    date: todayIso(),
    categoryId: '',
    description: ''
  };
  protected recurringEntry = {
    label: '',
    amount: 0,
    day: 10,
    categoryId: ''
  };
  protected installmentEntry = {
    description: '',
    total: 0,
    count: 2,
    startDate: todayIso(),
    categoryId: ''
  };

  protected editingTransaction: TransactionEntry | null = null;
  protected editScope: EditScope = 'single';
  protected editDraft = {
    date: todayIso(),
    amount: 0,
    categoryId: '',
    description: ''
  };

  constructor() {
    this.loadMonth(this.selectedMonth());
  }

  protected loadMonth(monthId: MonthId): void {
    this.selectedMonth.set(monthId);
    this.budgetStore.ensureMonth(monthId);
    this.transactionsStore.bootstrapMonth(monthId);
    const firstCategory = this.categories()[0]?.id ?? '';
    if (!this.singleEntry.categoryId) {
      this.singleEntry.categoryId = firstCategory;
    }
    if (!this.recurringEntry.categoryId) {
      this.recurringEntry.categoryId = firstCategory;
    }
    if (!this.installmentEntry.categoryId) {
      this.installmentEntry.categoryId = firstCategory;
    }
  }

  protected onMonthChange(monthRaw: string): void {
    this.loadMonth(monthRaw as MonthId);
  }

  protected submitEntry(): void {
    if (this.mode === 'single') {
      if (!this.singleEntry.amount) {
        return;
      }
      const amount = this.singleEntry.type === 'expense' ? -Math.abs(this.singleEntry.amount) : Math.abs(this.singleEntry.amount);
      this.transactionsStore.addQuickEntry({
        monthId: this.selectedMonth(),
        amount,
        date: this.singleEntry.date,
        categoryId: this.singleEntry.categoryId,
        description: this.singleEntry.description
      });
      this.singleEntry.amount = 0;
      this.singleEntry.description = '';
      return;
    }

    if (this.mode === 'recurring') {
      if (!this.recurringEntry.amount || !this.recurringEntry.categoryId || !this.recurringEntry.label.trim()) {
        return;
      }

      this.transactionsStore.addRecurringExpense({
        monthId: this.selectedMonth(),
        label: this.recurringEntry.label,
        amount: this.recurringEntry.amount,
        day: this.recurringEntry.day,
        categoryId: this.recurringEntry.categoryId
      });
      this.recurringEntry.label = '';
      this.recurringEntry.amount = 0;
      return;
    }

    if (!this.installmentEntry.total || !this.installmentEntry.categoryId || this.installmentEntry.count < 2) {
      return;
    }

    this.transactionsStore.addInstallments({
      total: this.installmentEntry.total,
      count: this.installmentEntry.count,
      startDate: this.installmentEntry.startDate,
      categoryId: this.installmentEntry.categoryId,
      description: this.installmentEntry.description
    });

    this.installmentEntry.description = '';
    this.installmentEntry.total = 0;
  }

  protected startEdit(transaction: TransactionEntry): void {
    this.editingTransaction = transaction;
    this.editScope = 'single';
    this.editDraft = {
      date: transaction.date,
      amount: Math.abs(transaction.amount),
      categoryId: transaction.categoryId,
      description: transaction.description || ''
    };
  }

  protected saveEdit(): void {
    if (!this.editingTransaction) {
      return;
    }

    this.transactionsStore.editTransaction(
      this.editingTransaction.id,
      {
        date: this.editDraft.date,
        amount: this.editDraft.amount,
        categoryId: this.editDraft.categoryId,
        description: this.editDraft.description
      },
      this.editScope
    );
    this.editingTransaction = null;
  }

  protected deleteTransaction(transaction: TransactionEntry): void {
    let scope: EditScope = 'single';
    if (transaction.recurrenceId) {
      scope = window.confirm('Remover série inteira? (OK = série, Cancelar = somente este item)') ? 'series' : 'single';
    }
    this.transactionsStore.deleteTransaction(transaction.id, scope);
    if (this.editingTransaction?.id === transaction.id) {
      this.editingTransaction = null;
    }
  }

  protected categoryLabel(categoryId: string): string {
    if (categoryId === INCOME_CATEGORY_ID) {
      return 'Entradas';
    }
    return this.categoryMap().get(categoryId) ?? categoryId;
  }
}
