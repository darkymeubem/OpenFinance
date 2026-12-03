import { isMonthKey, type MonthKey } from "@/domain/expense";
import { TIME_ZONE } from "@/domain/months";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brlCompact = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatBRL = (cents: number): string => brl.format(cents / 100);
export const formatBRLCompact = (cents: number): string => brlCompact.format(cents / 100);

function monthDate(month: MonthKey): Date {
  if (!isMonthKey(month)) throw new Error(`Mês inválido: ${month}`);
  return new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1));
}

/** "novembro de 2026" */
export const formatMonthLong = (month: MonthKey): string =>
  new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthDate(month));

/** "nov" */
export const formatMonthShort = (month: MonthKey): string =>
  new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" })
    .format(monthDate(month))
    .replace(".", "");

/** "nov/26", para o seletor de mês. */
export const formatMonthChip = (month: MonthKey): string =>
  `${formatMonthShort(month)}/${month.slice(2, 4)}`;

/** "qui., 27 de nov." */
export const formatDayHeading = (iso: string): string =>
  new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));

/** "14:35" */
export const formatTime = (iso: string): string =>
  new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));

/** "20 de dez." a partir de yyyy-MM-dd. */
export const formatDayShort = (day: string): string =>
  new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
