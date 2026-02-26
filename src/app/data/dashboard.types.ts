export interface KpiData {
  label: string;
  value: string;
  helper: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface CashEvent {
  date: string;
  title: string;
  category: 'income' | 'expense';
  amount: number;
  projectedBalance: number;
  critical?: boolean;
}

export interface MonthlySnapshot {
  month: string;
  income: number;
  obligations: number;
  freeBalance: number;
}

export interface DebtItem {
  name: string;
  remainingValue: number;
  installmentsLeft: number;
  nextDueDate: string;
  interestType: 'com_juros' | 'sem_juros';
}

export interface RiskAlert {
  severity: 'danger' | 'warning' | 'info';
  title: string;
  description: string;
}
