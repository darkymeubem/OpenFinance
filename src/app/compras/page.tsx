import { expensesOfMonth, sumCents } from "@/domain/aggregations";
import { ExpenseList } from "@/components/expense-list";
import { MonthPicker } from "@/components/month-picker";
import { Shell } from "@/components/shell";
import { formatBRL } from "@/lib/format";
import { loadMonthView } from "@/lib/load-month-view";

export const dynamic = "force-dynamic";

export default async function ComprasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string | string[] }>;
}) {
  const { mes } = await searchParams;
  const { expenses, months, currentMonth, selectedMonth, demo } =
    await loadMonthView(mes);
  const monthExpenses = expensesOfMonth(expenses, selectedMonth);

  return (
    <Shell
      title="Compras"
      active="compras"
      month={selectedMonth}
      currentMonth={currentMonth}
      demo={demo}
    >
      <MonthPicker
        months={months}
        selected={selectedMonth}
        current={currentMonth}
        path="/compras"
      />
      <p className="px-1 text-sm text-muted">
        {monthExpenses.length} {monthExpenses.length === 1 ? "compra" : "compras"} ·{" "}
        <span className="tabular font-medium text-ink">
          {formatBRL(sumCents(monthExpenses))}
        </span>
      </p>
      <ExpenseList expenses={monthExpenses} />
    </Shell>
  );
}
