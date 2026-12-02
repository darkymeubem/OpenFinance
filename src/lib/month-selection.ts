import { isMonthKey, type MonthKey } from "@/domain/expense";

/**
 * Mês exibido: o pedido em `?mes=` se for válido e estiver disponível;
 * caso contrário, o mês atual.
 */
export function resolveMonth(
  requested: string | string[] | undefined,
  available: readonly MonthKey[],
  current: MonthKey,
): MonthKey {
  const value = Array.isArray(requested) ? requested[0] : requested;
  return isMonthKey(value) && available.includes(value) ? value : current;
}

export const withMonth = (path: string, month: MonthKey, current: MonthKey): string =>
  month === current ? path : `${path}?mes=${month}`;
