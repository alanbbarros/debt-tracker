import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { getCurrentMonthId } from './core/utils/date.utils';
import { BudgetStore } from './core/stores/budget.store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly budgetStore = inject(BudgetStore);
  private readonly router = inject(Router);
  protected readonly sidebarCollapsed = signal(false);

  protected readonly quickDashboardRoute = computed(() => {
    const monthId = this.budgetStore.getPreferredMonthId(getCurrentMonthId());
    return `/dashboard/${monthId}`;
  });
  protected readonly yearReportRoute = `/reports/year/${new Date().getFullYear()}`;
  protected readonly navItems = computed(() => [
    { label: 'Dashboard', icon: 'dashboard', route: this.quickDashboardRoute() },
    { label: 'Lancamentos', icon: 'transactions', route: '/transactions' },
    { label: 'Categorias', icon: 'categories', route: '/categories' },
    { label: 'Relatorios', icon: 'reports', route: this.yearReportRoute },
    { label: 'Dados', icon: 'settings', route: '/settings/data' }
  ]);

  protected navigateToCurrentDashboard(): void {
    this.router.navigateByUrl(this.quickDashboardRoute());
  }

  protected toggleSidebar(): void {
    this.sidebarCollapsed.update((value) => !value);
  }
}
