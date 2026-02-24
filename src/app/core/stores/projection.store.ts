import { Injectable } from '@angular/core';
import { AppStateRepository } from '../data-access/app-state.repository';
import { DailyProjection, MonthId } from '../models/app.models';
import { BudgetStore } from './budget.store';
import { dateInMonth, getDaysInMonth, parseMonthId } from '../utils/date.utils';
import { roundCurrency, sum } from '../utils/finance.utils';

export interface CalendarEventItem {
  id: string;
  date: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
}

export interface MonthKpis {
  plannedIncome: number;
  plannedCategoryTotal: number;
  spentAmount: number;
  availableNow: number;
  committedPercent: number;
}

@Injectable({ providedIn: 'root' })
export class ProjectionStore {
  constructor(
    private readonly repository: AppStateRepository,
    private readonly budgetStore: BudgetStore
  ) {}

  dailyProjection(monthId: MonthId): DailyProjection[] {
    this.budgetStore.ensureMonth(monthId);
    const month = this.budgetStore.monthSummary(monthId);
    const days = getDaysInMonth(monthId);
    const state = this.repository.state();

    const expenses = state.transactions.filter((transaction) => transaction.monthId === monthId && transaction.amount < 0);
    const spentAmount = sum(expenses.map((transaction) => Math.abs(transaction.amount)));
    const remainingPlannedSpend = Math.max(0, month.plannedCategoryTotal - spentAmount);
    const plannedDailyBurn = remainingPlannedSpend / Math.max(days.length, 1);

    const transactionByDate = new Map<string, number>();
    state.transactions
      .filter((transaction) => transaction.monthId === monthId)
      .forEach((transaction) => {
        transactionByDate.set(transaction.date, roundCurrency((transactionByDate.get(transaction.date) ?? 0) + transaction.amount));
      });

    const incomeByDate = new Map<string, number>();
    this.budgetStore.incomePlansForMonth(monthId).forEach((income) => {
      const date = dateInMonth(monthId, income.day);
      incomeByDate.set(date, roundCurrency((incomeByDate.get(date) ?? 0) + income.amount));
    });

    const result: DailyProjection[] = [];
    let conservative = month.carryoverFromPreviousMonth;
    let planned = month.carryoverFromPreviousMonth;
    let accumulatedPlannedBurn = 0;

    days.forEach((date) => {
      const eventsTotal = roundCurrency((transactionByDate.get(date) ?? 0) + (incomeByDate.get(date) ?? 0));
      conservative = roundCurrency(conservative + eventsTotal);
      accumulatedPlannedBurn = roundCurrency(accumulatedPlannedBurn + plannedDailyBurn);
      planned = roundCurrency(conservative - accumulatedPlannedBurn);

      let riskLevel: 'low' | 'medium' | 'high' = 'low';
      if (conservative < 0) {
        riskLevel = 'high';
      } else if (conservative < month.plannedIncome * 0.1) {
        riskLevel = 'medium';
      }

      result.push({
        date,
        conservativeBalance: conservative,
        plannedBalance: planned,
        eventsTotal,
        riskLevel
      });
    });

    return result;
  }

  calendarEvents(monthId: MonthId): CalendarEventItem[] {
    const events: CalendarEventItem[] = [];
    const state = this.repository.state();

    this.budgetStore.incomePlansForMonth(monthId).forEach((income) => {
      events.push({
        id: income.id,
        date: dateInMonth(monthId, income.day),
        title: income.label,
        amount: income.amount,
        type: 'income'
      });
    });

    state.transactions
      .filter((transaction) => transaction.monthId === monthId)
      .forEach((transaction) => {
        events.push({
          id: transaction.id,
          date: transaction.date,
          title: transaction.description || (transaction.amount > 0 ? 'Entrada manual' : 'Saída'),
          amount: transaction.amount,
          type: transaction.amount >= 0 ? 'income' : 'expense'
        });
      });

    return events.sort((a, b) => `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`));
  }

  monthKpis(monthId: MonthId): MonthKpis {
    const month = this.budgetStore.monthSummary(monthId);
    const spentAmount = sum(
      this.repository
        .state()
        .transactions.filter((transaction) => transaction.monthId === monthId && transaction.amount < 0)
        .map((transaction) => Math.abs(transaction.amount))
    );

    const committedPercent = month.plannedCategoryTotal
      ? roundCurrency((spentAmount / month.plannedCategoryTotal) * 100)
      : 0;
    const availableNow = roundCurrency(month.carryoverFromPreviousMonth + month.plannedIncome - spentAmount);

    return {
      plannedIncome: month.plannedIncome,
      plannedCategoryTotal: month.plannedCategoryTotal,
      spentAmount,
      availableNow,
      committedPercent
    };
  }

  yearSummary(year: number): {
    monthId: MonthId;
    label: string;
    income: number;
    planned: number;
    spent: number;
    projectedEnd: number;
  }[] {
    const summary = [];

    for (let month = 1; month <= 12; month += 1) {
      const monthId = `${year}-${String(month).padStart(2, '0')}` as MonthId;
      this.budgetStore.ensureMonth(monthId);
      const monthSummary = this.budgetStore.monthSummary(monthId);
      const kpis = this.monthKpis(monthId);
      const monthDate = new Date(year, month - 1, 1);
      summary.push({
        monthId,
        label: monthDate.toLocaleDateString('pt-BR', { month: 'short' }),
        income: monthSummary.plannedIncome,
        planned: monthSummary.plannedCategoryTotal,
        spent: kpis.spentAmount,
        projectedEnd: monthSummary.projectedEndBalance
      });
    }

    return summary;
  }

  monthOffset(monthId: MonthId, delta: number): MonthId {
    const { year, month1Based } = parseMonthId(monthId);
    const date = new Date(year, month1Based - 1 + delta, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` as MonthId;
  }
}
