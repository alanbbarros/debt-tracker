import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BudgetStore } from '../../core/stores/budget.store';
import { CategoryType, MonthId } from '../../core/models/app.models';
import { getCurrentMonthId, toMonthLabel } from '../../core/utils/date.utils';

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categories.page.html',
  styleUrl: './categories.page.scss'
})
export class CategoriesPage {
  private readonly budgetStore = inject(BudgetStore);

  protected readonly selectedMonth = signal<MonthId>(this.budgetStore.getPreferredMonthId(getCurrentMonthId()));
  protected readonly monthLabel = computed(() => toMonthLabel(this.selectedMonth()));
  protected readonly month = computed(() => this.budgetStore.monthSummary(this.selectedMonth()));
  protected readonly categories = computed(() => this.budgetStore.categoriesForMonth(this.selectedMonth()));

  protected newCategory = {
    name: '',
    type: 'variable' as CategoryType,
    limitAmount: 0
  };

  protected readonly categoryTypes: CategoryType[] = ['fixed', 'variable', 'savings', 'debt'];
  protected errorMessage = '';

  constructor() {
    this.loadMonth(this.selectedMonth());
  }

  protected loadMonth(monthId: MonthId): void {
    this.selectedMonth.set(monthId);
    this.budgetStore.ensureMonth(monthId);
  }

  protected onMonthChange(monthRaw: string): void {
    this.loadMonth(monthRaw as MonthId);
  }

  protected addCategory(): void {
    if (!this.newCategory.name.trim()) {
      return;
    }
    this.budgetStore.addCategory(this.selectedMonth(), {
      name: this.newCategory.name,
      type: this.newCategory.type,
      limitAmount: this.newCategory.limitAmount
    });
    this.newCategory = { name: '', type: 'variable', limitAmount: 0 };
  }

  protected saveCategory(categoryId: string, name: string, type: string, limitAmount: number): void {
    this.budgetStore.updateCategory(categoryId, {
      name: name.trim(),
      type: type as CategoryType,
      limitAmount
    });
  }

  protected removeCategory(categoryId: string): void {
    try {
      this.errorMessage = '';
      this.budgetStore.removeCategory(categoryId);
    } catch (error) {
      this.errorMessage = (error as Error).message;
    }
  }
}
