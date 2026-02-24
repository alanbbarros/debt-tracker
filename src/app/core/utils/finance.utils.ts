export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function committedPercent(limitAmount: number, spentAmount: number): number {
  if (limitAmount <= 0) {
    return spentAmount > 0 ? 100 : 0;
  }
  return Math.min(999, roundCurrency((spentAmount / limitAmount) * 100));
}

export function splitInstallments(total: number, installments: number): number[] {
  const totalInCents = Math.round(total * 100);
  const base = Math.floor(totalInCents / installments);
  const remainder = totalInCents % installments;

  return new Array(installments).fill(0).map((_, index) => {
    const cents = base + (index < remainder ? 1 : 0);
    return cents / 100;
  });
}

export function sum(values: number[]): number {
  return roundCurrency(values.reduce((acc, current) => acc + current, 0));
}
