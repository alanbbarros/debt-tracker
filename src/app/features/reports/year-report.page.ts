import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProjectionStore } from '../../core/stores/projection.store';

@Component({
  selector: 'app-year-report-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './year-report.page.html',
  styleUrl: './year-report.page.scss'
})
export class YearReportPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly projectionStore = inject(ProjectionStore);

  protected readonly year = signal<number>(new Date().getFullYear());
  protected readonly rows = computed(() => this.projectionStore.yearSummary(this.year()));
  protected readonly totals = computed(() => {
    const rows = this.rows();
    return {
      income: rows.reduce((acc, row) => acc + row.income, 0),
      planned: rows.reduce((acc, row) => acc + row.planned, 0),
      spent: rows.reduce((acc, row) => acc + row.spent, 0),
      projectedEnd: rows.reduce((acc, row) => acc + row.projectedEnd, 0)
    };
  });
  protected readonly maxProjection = computed(() => Math.max(...this.rows().map((row) => Math.abs(row.projectedEnd)), 1));

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('year') || new Date().getFullYear())),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((year) => this.year.set(year));
  }

  protected previousYear(): void {
    this.router.navigateByUrl(`/reports/year/${this.year() - 1}`);
  }

  protected nextYear(): void {
    this.router.navigateByUrl(`/reports/year/${this.year() + 1}`);
  }

  protected abs(value: number): number {
    return Math.abs(value);
  }
}
