export type MonthId =
  `${number}-${'01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | '10' | '11' | '12'}`;

export type CategoryType = 'fixed' | 'variable' | 'savings' | 'debt';

export type BudgetStatus = 'open' | 'closed';

export type TransactionSource = 'manual' | 'recurrence' | 'installment';

export const APP_STATE_SCHEMA_VERSION = '1.0.0' as const;
export const INCOME_CATEGORY_ID = 'income';

export interface BudgetMonth {
  id: MonthId;
  plannedIncome: number;
  carryoverFromPreviousMonth: number;
  plannedCategoryTotal: number;
  projectedEndBalance: number;
  status: BudgetStatus;
}

export interface CategoryPlan {
  id: string;
  monthId: MonthId;
  name: string;
  type: CategoryType;
  limitAmount: number;
  spentAmount: number;
  committedPercent: number;
}

export interface TransactionEntry {
  id: string;
  monthId: MonthId;
  date: string;
  amount: number;
  categoryId: string;
  description?: string;
  source: TransactionSource;
  recurrenceId?: string;
  installmentGroupId?: string;
}

export interface DailyProjection {
  date: string;
  conservativeBalance: number;
  plannedBalance: number;
  eventsTotal: number;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface AlertItem {
  id: string;
  monthId: MonthId;
  severity: 'info' | 'warning' | 'danger';
  message: string;
  type: 'overbudget' | 'category_limit' | 'negative_projection' | 'upcoming_fixed';
}

export interface AppDataExportV1 {
  schemaVersion: '1.0.0';
  exportedAt: string;
  months: BudgetMonth[];
  categories: CategoryPlan[];
  transactions: TransactionEntry[];
}

export interface MonthlyIncomePlan {
  id: string;
  monthId: MonthId;
  label: string;
  amount: number;
  day: number;
}

export interface RecurringExpenseRule {
  id: string;
  monthId: MonthId;
  label: string;
  amount: number;
  day: number;
  categoryId: string;
}

export interface AppState {
  months: BudgetMonth[];
  categories: CategoryPlan[];
  transactions: TransactionEntry[];
  incomePlans: MonthlyIncomePlan[];
  recurringRules: RecurringExpenseRule[];
}

export interface QuickEntryInput {
  monthId: MonthId;
  date: string;
  amount: number;
  categoryId: string;
  description?: string;
  source?: TransactionSource;
}
