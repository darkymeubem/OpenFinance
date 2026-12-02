import { selectableMonths } from "@/domain/aggregations";
import type { Expense, MonthKey } from "@/domain/expense";
import { monthKeyOf } from "@/domain/months";
import { getExpenseRepository, isDemoData } from "@/data/repository";
import { resolveMonth } from "./month-selection";

export interface MonthView {
  expenses: Expense[];
  months: MonthKey[];
  currentMonth: MonthKey;
  selectedMonth: MonthKey;
  demo: boolean;
}

/** Carrega os dados e resolve o mês selecionado a partir de `?mes=`. */
export async function loadMonthView(
  requestedMonth: string | string[] | undefined,
): Promise<MonthView> {
  const expenses = await getExpenseRepository().list();
  const currentMonth = monthKeyOf(new Date());
  const months = selectableMonths(expenses, currentMonth);
  return {
    expenses,
    months,
    currentMonth,
    selectedMonth: resolveMonth(requestedMonth, months, currentMonth),
    demo: isDemoData(),
  };
}
