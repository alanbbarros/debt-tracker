import { MonthId } from '../models/app.models';

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function toMonthId(year: number, month1Based: number): MonthId {
  return `${year}-${pad2(month1Based)}` as MonthId;
}

export function parseMonthId(monthId: MonthId): { year: number; month1Based: number } {
  const [year, month] = monthId.split('-');
  return { year: Number(year), month1Based: Number(month) };
}

export function getCurrentMonthId(reference = new Date()): MonthId {
  return toMonthId(reference.getFullYear(), reference.getMonth() + 1);
}

export function monthFromIsoDate(dateIso: string): MonthId {
  const [year, month] = dateIso.split('-');
  return `${year}-${month}` as MonthId;
}

export function shiftMonth(monthId: MonthId, offset: number): MonthId {
  const { year, month1Based } = parseMonthId(monthId);
  const date = new Date(year, month1Based - 1 + offset, 1);
  return toMonthId(date.getFullYear(), date.getMonth() + 1);
}

export function getDaysInMonth(monthId: MonthId): string[] {
  const { year, month1Based } = parseMonthId(monthId);
  const lastDay = new Date(year, month1Based, 0).getDate();
  const dates: string[] = [];
  for (let day = 1; day <= lastDay; day += 1) {
    dates.push(`${year}-${pad2(month1Based)}-${pad2(day)}`);
  }
  return dates;
}

export function dateInMonth(monthId: MonthId, day: number): string {
  const days = getDaysInMonth(monthId);
  const boundedDay = Math.max(1, Math.min(days.length, day));
  return days[boundedDay - 1];
}

export function toMonthLabel(monthId: MonthId, locale = 'pt-BR'): string {
  const { year, month1Based } = parseMonthId(monthId);
  const date = new Date(year, month1Based - 1, 1);
  return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
}

export function todayIso(): string {
  return toIsoDate(new Date());
}
