import type { Expense, MonthKey } from "./expense";
import { elapsedDays } from "./months";

export interface MonthKpis {
  totalCents: number;
  purchaseCount: number;
  /** Total ÷ dias decorridos (centavos, arredondado). 0 em mês futuro ou sem dados. */
  averagePerDayCents: number;
  /** Total ÷ compras (centavos, arredondado). 0 sem compras. */
  averageTicketCents: number;
  largest: Expense | null;
}

/** Indicadores de um mês; `expenses` já deve estar filtrado para `month`. */
export function monthKpis(
  expenses: readonly Expense[],
  month: MonthKey,
  now: Date,
): MonthKpis {
  const purchaseCount = expenses.length;
  const totalCents = expenses.reduce((sum, e) => sum + e.amountCents, 0);
  const days = elapsedDays(month, now);
  let largest: Expense | null = null;
  for (const e of expenses) {
    if (largest === null || e.amountCents > largest.amountCents) largest = e;
  }
  return {
    totalCents,
    purchaseCount,
    averagePerDayCents:
      purchaseCount === 0 || days === 0 ? 0 : Math.round(totalCents / days),
    averageTicketCents: purchaseCount === 0 ? 0 : Math.round(totalCents / purchaseCount),
    largest,
  };
}
