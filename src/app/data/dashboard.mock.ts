import { CashEvent, DebtItem, KpiData, MonthlySnapshot, RiskAlert } from './dashboard.types';

export const kpis: KpiData[] = [
  {
    label: 'Saldo atual',
    value: 'R$ 5.280,00',
    helper: 'Atualizado hoje às 08:00',
    trend: 'neutral'
  },
  {
    label: 'Saldo mínimo projetado',
    value: 'R$ 1.140,00',
    helper: 'Ponto crítico em 18/03',
    trend: 'down'
  },
  {
    label: 'Total ainda devido',
    value: 'R$ 28.450,00',
    helper: '5 dívidas ativas',
    trend: 'down'
  },
  {
    label: 'Quitação total estimada',
    value: 'Nov/2027',
    helper: 'Mantendo ritmo atual',
    trend: 'up'
  }
];

export const events: CashEvent[] = [
  { date: '05/03', title: 'Salário CLT', category: 'income', amount: 6200, projectedBalance: 9020 },
  { date: '08/03', title: 'Cartão Nubank', category: 'expense', amount: -1490, projectedBalance: 7530, critical: true },
  { date: '15/03', title: 'Freela UI', category: 'income', amount: 1800, projectedBalance: 9330 },
  { date: '18/03', title: 'Parcela Empréstimo Banco X', category: 'expense', amount: -3840, projectedBalance: 5490, critical: true },
  { date: '22/03', title: 'Financiamento Y', category: 'expense', amount: -2230, projectedBalance: 3260 }
];

export const monthSnapshots: MonthlySnapshot[] = [
  { month: 'Mar/2026', income: 9000, obligations: 7560, freeBalance: 1440 },
  { month: 'Abr/2026', income: 9000, obligations: 7120, freeBalance: 1880 },
  { month: 'Mai/2026', income: 9000, obligations: 6700, freeBalance: 2300 },
  { month: 'Jun/2026', income: 9000, obligations: 6120, freeBalance: 2880 }
];

export const debts: DebtItem[] = [
  {
    name: 'Empréstimo Pessoal Banco X',
    remainingValue: 12400,
    installmentsLeft: 11,
    nextDueDate: '18/03/2026',
    interestType: 'com_juros'
  },
  {
    name: 'Cartão Nubank parcelado',
    remainingValue: 4860,
    installmentsLeft: 4,
    nextDueDate: '08/03/2026',
    interestType: 'sem_juros'
  },
  {
    name: 'Financiamento Notebook',
    remainingValue: 11190,
    installmentsLeft: 9,
    nextDueDate: '22/03/2026',
    interestType: 'com_juros'
  }
];

export const alerts: RiskAlert[] = [
  {
    severity: 'warning',
    title: 'Comprometimento elevado em março',
    description: 'Obrigações representam 84% da receita prevista no mês.'
  },
  {
    severity: 'danger',
    title: 'Pagamento relevante em 2 dias',
    description: 'Parcela de R$ 3.840,00 do Empréstimo Banco X vence em 18/03.'
  },
  {
    severity: 'info',
    title: 'Disponível seguro até próximo salário',
    description: 'Você pode gastar até R$ 1.220,00 sem comprometer pagamentos previstos.'
  }
];
