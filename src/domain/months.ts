import { isMonthKey, type MonthKey } from "./expense";

export const TIME_ZONE = "America/Sao_Paulo";

function parseMonth(month: MonthKey): { year: number; month: number } {
  if (!isMonthKey(month)) throw new Error(`Mês inválido: ${month}`);
  return { year: Number(month.slice(0, 4)), month: Number(month.slice(5, 7)) };
}

const toKey = (year: number, month: number): MonthKey =>
  `${year}-${String(month).padStart(2, "0")}`;

/** Mês (yyyy-MM) de um instante, no fuso de São Paulo. */
export function monthKeyOf(date: Date, timeZone: string = TIME_ZONE): MonthKey {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  return `${year}-${month}`;
}

/** Dia (yyyy-MM-dd) de um instante ISO, no fuso de São Paulo. */
export function dayKeyOf(iso: string, timeZone: string = TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function shiftMonth(month: MonthKey, delta: number): MonthKey {
  const { year, month: m } = parseMonth(month);
  const index = year * 12 + (m - 1) + delta;
  return toKey(Math.floor(index / 12), (index % 12) + 1);
}

/** Meses consecutivos de `from` até `to`, inclusive, em ordem crescente. */
export function monthRange(from: MonthKey, to: MonthKey): MonthKey[] {
  const months: MonthKey[] = [];
  for (let m = from; m <= to; m = shiftMonth(m, 1)) months.push(m);
  return months;
}

/** Quantidade de dias do mês (28 a 31). */
export function daysInMonth(month: MonthKey): number {
  const { year, month: m } = parseMonth(month);
  return new Date(Date.UTC(year, m, 0)).getUTCDate();
}

/** Dia do mês (1 a 31) de um instante, no fuso de São Paulo. */
export function dayOfMonth(date: Date, timeZone: string = TIME_ZONE): number {
  return Number(dayKeyOf(date.toISOString(), timeZone).slice(8, 10));
}

/**
 * Quantos dias do mês já "valeram" em `now` (fuso de São Paulo): o dia de hoje se
 * `month` é o mês corrente, o mês inteiro se já passou, 0 se ainda não começou.
 */
export function elapsedDays(month: MonthKey, now: Date): number {
  const nowMonth = monthKeyOf(now);
  if (month < nowMonth) return daysInMonth(month);
  if (month > nowMonth) return 0;
  return Math.min(dayOfMonth(now), daysInMonth(month));
}
