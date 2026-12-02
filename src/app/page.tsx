import Link from "next/link";
import {
  expensesOfMonth,
  monthlyTotals,
  percentChange,
  sumCents,
  totalsByCategory,
} from "@/domain/aggregations";
import { shiftMonth } from "@/domain/months";
import { CategoryBreakdown } from "@/components/category-breakdown";
import { ExpenseList } from "@/components/expense-list";
import { MonthPicker } from "@/components/month-picker";
import { MonthlyBars } from "@/components/monthly-bars";
import { Shell } from "@/components/shell";
import { SummaryCard } from "@/components/summary-card";
import { loadMonthView } from "@/lib/load-month-view";
import { withMonth } from "@/lib/month-selection";

export const dynamic = "force-dynamic";

const CHART_MONTHS = 6;
const RECENT_COUNT = 5;

export default async function ResumoPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string | string[] }>;
}) {
  const { mes } = await searchParams;
  const view = await loadMonthView(mes);
  const { expenses, months, currentMonth, selectedMonth, demo } = view;

  const monthExpenses = expensesOfMonth(expenses, selectedMonth);
  const previousMonth = shiftMonth(selectedMonth, -1);
  const total = sumCents(monthExpenses);
  const previousTotal = sumCents(expensesOfMonth(expenses, previousMonth));

  const evolution = monthlyTotals(expenses, currentMonth).slice(-CHART_MONTHS);

  return (
    <Shell
      title="Resumo"
      active="resumo"
      month={selectedMonth}
      currentMonth={currentMonth}
      demo={demo}
    >
      <MonthPicker
        months={months}
        selected={selectedMonth}
        current={currentMonth}
        path="/"
      />
      <SummaryCard
        month={selectedMonth}
        previousMonth={previousMonth}
        totalCents={total}
        purchaseCount={monthExpenses.length}
        changePercent={percentChange(total, previousTotal)}
      />
      <CategoryBreakdown categories={totalsByCategory(monthExpenses)} />
      <MonthlyBars months={evolution} selected={selectedMonth} current={currentMonth} />

      <section aria-labelledby="recent-heading" className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between px-1">
          <h2 id="recent-heading" className="text-base font-semibold">
            Últimas compras
          </h2>
          <Link
            href={withMonth("/compras", selectedMonth, currentMonth)}
            className="flex min-h-11 items-center text-sm font-medium text-accent"
          >
            Ver todas
          </Link>
        </div>
        <ExpenseList expenses={monthExpenses.slice(0, RECENT_COUNT)} />
      </section>
    </Shell>
  );
}
