export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export type IntervalUnit = 'day' | 'days' | 'week' | 'weeks' | 'month' | 'months' | 'year' | 'years';

function addInterval(date: Date, value: number, unit: IntervalUnit): Date {
  const d = new Date(date.getTime());
  if (unit.startsWith('day')) d.setDate(d.getDate() + value);
  else if (unit.startsWith('week')) d.setDate(d.getDate() + value * 7);
  else if (unit.startsWith('month')) d.setMonth(d.getMonth() + value);
  else if (unit.startsWith('year')) d.setFullYear(d.getFullYear() + value);
  return d;
}

/**
 * Given a subscription's original due date and its billing interval,
 * returns the next occurrence on or after `from` (defaults to now).
 */
export function getNextRenewalDate(
  dueDate: string,
  intervalValue: number,
  intervalUnit: string,
  from: Date = new Date()
): Date | null {
  if (!dueDate) return null;
  let current = new Date(dueDate);
  if (isNaN(current.getTime())) return null;

  const value = intervalValue && intervalValue > 0 ? intervalValue : 1;
  const unit = (intervalUnit || 'months') as IntervalUnit;

  const fromMidnight = new Date(from.getFullYear(), from.getMonth(), from.getDate());

  // Safety cap to avoid infinite loops on malformed data
  let iterations = 0;
  while (current < fromMidnight && iterations < 2000) {
    current = addInterval(current, value, unit);
    iterations += 1;
  }
  return current;
}

export function daysUntil(date: Date, from: Date = new Date()): number {
  const fromMidnight = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const toMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((toMidnight.getTime() - fromMidnight.getTime()) / (1000 * 60 * 60 * 24));
}

/** Converts any billing amount/interval into an equivalent monthly cost. */
export function toMonthlyCost(amount: number, intervalValue: number, intervalUnit: string): number {
  const value = intervalValue && intervalValue > 0 ? intervalValue : 1;
  const unit = (intervalUnit || 'months').toString();
  if (unit.startsWith('day')) return (amount / value) * 30.44;
  if (unit.startsWith('week')) return (amount / value) * 4.348;
  if (unit.startsWith('month')) return amount / value;
  if (unit.startsWith('year')) return amount / (value * 12);
  return amount;
} 