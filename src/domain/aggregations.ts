import type { Expense, MonthKey } from "./expense";
import { monthRange } from "./months";

export interface CategoryTotal {
  category: string;
  totalCents: number;
  count: number;
  /** Fração do total do período, entre 0 e 1. */
  share: number;
}

export interface MonthTotal {
  month: MonthKey;
  totalCents: number;
}

export const expensesOfMonth = (
  expenses: readonly Expense[],
  month: MonthKey,
): Expense[] => expenses.filter((e) => e.month === month);

export const sumCents = (expenses: readonly Expense[]): number =>
  expenses.reduce((total, e) => total + e.amountCents, 0);

/** Totais por categoria, do maior para o menor. */
export function totalsByCategory(expenses: readonly Expense[]): CategoryTotal[] {
  const grand = sumCents(expenses);
  const groups = new Map<string, { totalCents: number; count: number }>();
  for (const e of expenses) {
    const group = groups.get(e.category) ?? { totalCents: 0, count: 0 };
    group.totalCents += e.amountCents;
    group.count += 1;
    groups.set(e.category, group);
  }
  return [...groups.entries()]
    .map(([category, g]) => ({
      category,
      ...g,
      share: grand === 0 ? 0 : g.totalCents / grand,
    }))
    .sort((a, b) => b.totalCents - a.totalCents || a.category.localeCompare(b.category));
}

/**
 * Total por mês, sem buracos: meses sem compras aparecem com zero.
 * O intervalo vai do primeiro mês com dados até `until` (ou o último mês com dados).
 */
export function monthlyTotals(
  expenses: readonly Expense[],
  until?: MonthKey,
): MonthTotal[] {
  if (expenses.length === 0) return [];
  const months = expenses.map((e) => e.month).sort();
  const first = months[0]!;
  const last =
    until && until > months[months.length - 1]! ? until : months[months.length - 1]!;
  return monthRange(first, last).map((month) => ({
    month,
    totalCents: sumCents(expensesOfMonth(expenses, month)),
  }));
}

/** Meses selecionáveis, do mais recente ao mais antigo, sempre incluindo `current`. */
export function selectableMonths(
  expenses: readonly Expense[],
  current: MonthKey,
): MonthKey[] {
  const dataMonths = expenses.map((e) => e.month).sort();
  const first = dataMonths[0] ?? current;
  const last = dataMonths.at(-1) ?? current;
  return monthRange(
    first < current ? first : current,
    last > current ? last : current,
  ).reverse();
}

/** Variação percentual de `previous` para `current`; null quando não há base de comparação. */
export const percentChange = (current: number, previous: number): number | null =>
  previous === 0 ? null : ((current - previous) / previous) * 100;
