import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BudgetStore } from '../../core/stores/budget.store';
import { getCurrentMonthId } from '../../core/utils/date.utils';

@Component({
  selector: 'app-home-redirect',
  standalone: true,
  template: '<p class="redirect-text">Carregando...</p>',
  styles: [
    `
      .redirect-text {
        margin: 2rem auto;
        text-align: center;
        color: var(--muted);
      }
    `
  ]
})
export class HomeRedirectComponent {
  private readonly router = inject(Router);
  private readonly budgetStore = inject(BudgetStore);

  constructor() {
    queueMicrotask(() => {
      const currentMonth = getCurrentMonthId();
      if (!this.budgetStore.hasData()) {
        this.router.navigateByUrl('/onboarding');
        return;
      }

      const targetMonth = this.budgetStore.getPreferredMonthId(currentMonth);
      this.router.navigateByUrl(`/dashboard/${targetMonth}`);
    });
  }
}
