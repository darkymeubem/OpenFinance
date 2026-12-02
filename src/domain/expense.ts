/** Mês no formato yyyy-MM, o mesmo gravado na coluna "Mês" da planilha. */
export type MonthKey = string;

export interface Expense {
  id: string;
  /** Instante da compra, ISO 8601 em UTC. */
  date: string;
  /** Mês da compra no fuso America/Sao_Paulo. */
  month: MonthKey;
  merchant: string;
  /** Valor em centavos, para não acumular erro de ponto flutuante. */
  amountCents: number;
  category: string;
  card: string;
}

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const isMonthKey = (value: unknown): value is MonthKey =>
  typeof value === "string" && MONTH_PATTERN.test(value);
