import { TestBed } from '@angular/core/testing';
import { AppStateRepository } from '../data-access/app-state.repository';
import { BudgetStore } from './budget.store';
import { TransactionsStore } from './transactions.store';
import { MonthId } from '../models/app.models';

describe('Budget + Transactions flow', () => {
  let repository: AppStateRepository;
  let budgetStore: BudgetStore;
  let transactionsStore: TransactionsStore;

  const baseMonth = '2026-03' as MonthId;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    repository = TestBed.inject(AppStateRepository);
    budgetStore = TestBed.inject(BudgetStore);
    transactionsStore = TestBed.inject(TransactionsStore);

    repository.reset();
    budgetStore.setupInitialMonth({
      monthId: baseMonth,
      carryoverFromPreviousMonth: 200,
      incomes: [
        { label: 'Salário', amount: 5000, day: 5 },
        { label: 'Freela', amount: 800, day: 20 }
      ],
      categories: [
        { name: 'Moradia', type: 'fixed', limitAmount: 1500 },
        { name: 'Comida', type: 'variable', limitAmount: 900 },
        { name: 'Lazer', type: 'variable', limitAmount: 400 }
      ],
      fixedExpenses: [{ label: 'Aluguel', amount: 1200, day: 10, categoryName: 'Moradia' }]
    });
  });

  it('should create month with planned totals', () => {
    const month = budgetStore.monthSummary(baseMonth);
    expect(month.plannedIncome).toBe(5800);
    expect(month.plannedCategoryTotal).toBe(2800);
  });

  it('should generate recurring expense and update category commitment', () => {
    transactionsStore.bootstrapMonth(baseMonth);
    const moradia = budgetStore.categoriesForMonth(baseMonth).find((category) => category.name === 'Moradia');

    expect(moradia).toBeDefined();
    expect(moradia?.spentAmount).toBe(1200);
    expect(moradia?.committedPercent).toBeCloseTo(80, 1);
  });

  it('should distribute installments across multiple months', () => {
    const comida = budgetStore.categoriesForMonth(baseMonth).find((category) => category.name === 'Comida');
    expect(comida).toBeDefined();

    transactionsStore.addInstallments({
      total: 300,
      count: 3,
      startDate: '2026-03-12',
      categoryId: comida!.id,
      description: 'Compra parcelada'
    });

    const marchTransactions = transactionsStore.listByMonth('2026-03' as MonthId);
    const aprilTransactions = transactionsStore.listByMonth('2026-04' as MonthId);
    const mayTransactions = transactionsStore.listByMonth('2026-05' as MonthId);

    expect(marchTransactions.some((transaction) => transaction.amount === -100)).toBeTrue();
    expect(aprilTransactions.some((transaction) => transaction.amount === -100)).toBeTrue();
    expect(mayTransactions.some((transaction) => transaction.amount === -100)).toBeTrue();
  });

  it('should close month and transfer projected balance to next month', () => {
    transactionsStore.bootstrapMonth(baseMonth);
    const monthBeforeClose = budgetStore.monthSummary(baseMonth);
    const nextMonth = budgetStore.closeMonth(baseMonth);
    const nextSummary = budgetStore.monthSummary(nextMonth);

    expect(nextMonth).toBe('2026-04');
    expect(nextSummary.carryoverFromPreviousMonth).toBe(monthBeforeClose.projectedEndBalance);
  });
});
