import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { AlertsStore } from '../../core/stores/alerts.store';
import { BudgetStore } from '../../core/stores/budget.store';
import { ProjectionStore } from '../../core/stores/projection.store';
import { TransactionsStore } from '../../core/stores/transactions.store';
import { MonthId } from '../../core/models/app.models';
import { getCurrentMonthId, toMonthLabel, todayIso } from '../../core/utils/date.utils';
import { MonthCalendarComponent } from '../../shared/components/month-calendar/month-calendar.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MonthCalendarComponent],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss'
})
export class DashboardPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly budgetStore = inject(BudgetStore);
  private readonly transactionsStore = inject(TransactionsStore);
  private readonly projectionStore = inject(ProjectionStore);
  private readonly alertsStore = inject(AlertsStore);

  protected readonly monthId = signal<MonthId>(getCurrentMonthId());
  protected readonly monthLabel = computed(() => toMonthLabel(this.monthId()));
  protected readonly monthSummary = computed(() => this.budgetStore.monthSummary(this.monthId()));
  protected readonly categories = computed(() => this.budgetStore.categoriesForMonth(this.monthId()));
  protected readonly kpis = computed(() => this.projectionStore.monthKpis(this.monthId()));
  protected readonly projections = computed(() => this.projectionStore.dailyProjection(this.monthId()));
  protected readonly calendarEvents = computed(() => this.projectionStore.calendarEvents(this.monthId()));
  protected readonly alerts = computed(() => this.alertsStore.alertsForMonth(this.monthId()));

  protected quickAddOpen = false;
  protected quickAdd = {
    date: todayIso(),
    amount: 0,
    type: 'expense' as 'expense' | 'income',
    categoryId: '',
    description: ''
  };

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => (params.get('month') as MonthId) || getCurrentMonthId()),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((monthId) => {
        this.monthId.set(monthId);
        this.budgetStore.setActiveMonth(monthId);
        this.budgetStore.ensureMonth(monthId);
        this.transactionsStore.bootstrapMonth(monthId);
        if (!this.quickAdd.categoryId) {
          this.quickAdd.categoryId = this.categories()[0]?.id ?? '';
        }
      });
  }

  protected goToPreviousMonth(): void {
    const previous = this.projectionStore.monthOffset(this.monthId(), -1);
    this.router.navigateByUrl(`/dashboard/${previous}`);
  }

  protected goToNextMonth(): void {
    const next = this.projectionStore.monthOffset(this.monthId(), 1);
    this.router.navigateByUrl(`/dashboard/${next}`);
  }

  protected toggleQuickAdd(): void {
    this.quickAddOpen = !this.quickAddOpen;
  }

  protected submitQuickAdd(): void {
    if (!this.quickAdd.amount) {
      return;
    }

    const signedAmount = this.quickAdd.type === 'expense' ? -Math.abs(this.quickAdd.amount) : Math.abs(this.quickAdd.amount);
    this.transactionsStore.addQuickEntry({
      monthId: this.monthId(),
      date: this.quickAdd.date,
      amount: signedAmount,
      categoryId: this.quickAdd.categoryId,
      description: this.quickAdd.description
    });

    this.quickAddOpen = false;
    this.quickAdd.amount = 0;
    this.quickAdd.description = '';
  }

  protected closeCurrentMonth(): void {
    const nextMonthId = this.budgetStore.closeMonth(this.monthId());
    this.router.navigateByUrl(`/dashboard/${nextMonthId}`);
  }
}
