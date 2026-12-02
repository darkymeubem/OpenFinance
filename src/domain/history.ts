import type { Expense, MonthKey } from "./expense";
import { isMonthKey } from "./expense";

export const ALL_MONTHS = "todos";
export const PAGE_SIZE = 20;
export const MAX_QUERY_LENGTH = 80;
const MAX_PAGE = 100_000;

export const SORT_ORDERS = ["recentes", "antigas", "maior", "menor"] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

export interface HistoryFilter {
  month: MonthKey | typeof ALL_MONTHS;
  category?: string;
  query?: string;
}

export interface HistoryParams {
  month: MonthKey | typeof ALL_MONTHS;
  category?: string;
  query: string;
  order: SortOrder;
  page: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
}

/** Minúsculas, sem acentos e com espaços colapsados, para comparar busca e estabelecimento. */
export function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function filterExpenses(
  expenses: readonly Expense[],
  { month, category, query }: HistoryFilter,
): Expense[] {
  const needle = normalizeSearch(query ?? "");
  return expenses.filter(
    (e) =>
      (month === ALL_MONTHS || e.month === month) &&
      (!category || e.category === category) &&
      (needle === "" || normalizeSearch(e.merchant).includes(needle)),
  );
}

const time = (e: Expense): number => Date.parse(e.date) || 0;

/** Ordena sem alterar a entrada; empates ficam em ordem estável, com data mais recente primeiro. */
export function sortExpenses(expenses: readonly Expense[], order: SortOrder): Expense[] {
  const byDateDesc = (a: Expense, b: Expense) => time(b) - time(a);
  const compare: Record<SortOrder, (a: Expense, b: Expense) => number> = {
    recentes: byDateDesc,
    antigas: (a, b) => time(a) - time(b),
    maior: (a, b) => b.amountCents - a.amountCents || byDateDesc(a, b),
    menor: (a, b) => a.amountCents - b.amountCents || byDateDesc(a, b),
  };
  return [...expenses].sort(compare[order]);
}

export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number = PAGE_SIZE,
): Page<T> {
  const size = Math.max(1, Math.floor(pageSize));
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / size));
  const requested = Number.isFinite(page) ? Math.floor(page) : 1;
  const current = Math.min(Math.max(requested, 1), pageCount);
  return {
    items: items.slice((current - 1) * size, current * size),
    page: current,
    pageCount,
    total,
  };
}

type RawValue = string | string[] | undefined;

const first = (value: RawValue): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/** Valida os parâmetros da URL; qualquer valor inválido cai no padrão. */
export function parseHistoryParams(
  raw: Record<string, RawValue>,
  options: {
    months: readonly MonthKey[];
    categories: readonly string[];
    currentMonth: MonthKey;
  },
): HistoryParams {
  const mes = first(raw.mes);
  const month: HistoryParams["month"] =
    mes === ALL_MONTHS
      ? ALL_MONTHS
      : isMonthKey(mes) && options.months.includes(mes)
        ? mes
        : options.currentMonth;

  const categoria = first(raw.categoria);
  const category =
    categoria !== undefined && options.categories.includes(categoria)
      ? categoria
      : undefined;

  const query = (first(raw.q) ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_QUERY_LENGTH);

  const ordem = first(raw.ordem);
  const order = SORT_ORDERS.find((o) => o === ordem) ?? "recentes";

  const pagina = first(raw.pagina);
  const page =
    pagina !== undefined && /^\d{1,9}$/.test(pagina)
      ? Math.min(Math.max(Number(pagina), 1), MAX_PAGE)
      : 1;

  return { month, category, query, order, page };
}
