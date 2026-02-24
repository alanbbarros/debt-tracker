import { Injectable } from '@angular/core';
import { AlertItem, MonthId } from '../models/app.models';
import { AppStateRepository } from '../data-access/app-state.repository';
import { BudgetStore } from './budget.store';
import { ProjectionStore } from './projection.store';

@Injectable({ providedIn: 'root' })
export class AlertsStore {
  constructor(
    private readonly repository: AppStateRepository,
    private readonly budgetStore: BudgetStore,
    private readonly projectionStore: ProjectionStore
  ) {}

  alertsForMonth(monthId: MonthId): AlertItem[] {
    const alerts: AlertItem[] = [];
    const month = this.budgetStore.monthSummary(monthId);
    const categories = this.budgetStore.categoriesForMonth(monthId);
    const projections = this.projectionStore.dailyProjection(monthId);
    const transactions = this.repository.state().transactions.filter((transaction) => transaction.monthId === monthId);

    if (month.plannedCategoryTotal > month.plannedIncome + month.carryoverFromPreviousMonth) {
      alerts.push({
        id: `overbudget-${monthId}`,
        monthId,
        severity: 'danger',
        type: 'overbudget',
        message:
          'Orçamento das categorias ultrapassou receitas + saldo carregado. Revise limites ou aumente as entradas planejadas.'
      });
    }

    categories
      .filter((category) => category.committedPercent >= 100)
      .slice(0, 3)
      .forEach((category) => {
        alerts.push({
          id: `cat-${category.id}`,
          monthId,
          severity: category.committedPercent >= 120 ? 'danger' : 'warning',
          type: 'category_limit',
          message: `Categoria ${category.name} está em ${category.committedPercent.toFixed(0)}% do limite.`
        });
      });

    const negativePoint = projections.find((projection) => projection.conservativeBalance < 0);
    if (negativePoint) {
      alerts.push({
        id: `neg-${negativePoint.date}`,
        monthId,
        severity: 'danger',
        type: 'negative_projection',
        message: `Saldo conservador fica negativo em ${new Date(negativePoint.date).toLocaleDateString('pt-BR')}.`
      });
    }

    const today = new Date();
    const upcoming = transactions.find((transaction) => {
      if (transaction.amount >= 0) {
        return false;
      }
      const daysAhead = Math.ceil((new Date(transaction.date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysAhead >= 0 && daysAhead <= 5;
    });

    if (upcoming) {
      alerts.push({
        id: `upcoming-${upcoming.id}`,
        monthId,
        severity: 'info',
        type: 'upcoming_fixed',
        message: `Há uma saída prevista em até 5 dias: ${Math.abs(upcoming.amount).toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        })}.`
      });
    }

    return alerts;
  }
}
