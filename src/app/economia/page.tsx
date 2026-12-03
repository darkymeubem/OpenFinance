import { expensesOfMonth, sumCents } from "@/domain/aggregations";
import { buildInsights, categoryChanges, projectMonthEnd } from "@/domain/insights";
import { shiftMonth } from "@/domain/months";
import { BudgetCard } from "@/components/economia/budget-card";
import { CategoryChangeList } from "@/components/economia/category-change-list";
import { InsightList } from "@/components/economia/insight-list";
import { TopMerchants } from "@/components/economia/top-merchants";
import { MonthPicker } from "@/components/month-picker";
import { Shell } from "@/components/shell";
import { loadConfig } from "@/lib/config";
import { loadMonthView } from "@/lib/load-month-view";

export const dynamic = "force-dynamic";

export default async function EconomiaPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string | string[] }>;
}) {
  const { mes } = await searchParams;
  const { expenses, months, currentMonth, selectedMonth, demo } =
    await loadMonthView(mes);
  const budgetCents = loadConfig().monthlyBudgetCents;
  const now = new Date();

  const previousMonth = shiftMonth(selectedMonth, -1);
  const monthExpenses = expensesOfMonth(expenses, selectedMonth);
  const spent = sumCents(monthExpenses);
  const projection = projectMonthEnd(expenses, selectedMonth, now);
  const insights = buildInsights({
    expenses,
    month: selectedMonth,
    previousMonth,
    budgetCents,
    now,
  });
  const changes = categoryChanges(
    monthExpenses,
    expensesOfMonth(expenses, previousMonth),
  );

  return (
    <Shell
      title="Economia"
      active="economia"
      month={selectedMonth}
      currentMonth={currentMonth}
      demo={demo}
    >
      <MonthPicker
        months={months}
        selected={selectedMonth}
        current={currentMonth}
        path="/economia"
      />
      <div className="grid grid-cols-1 gap-5 *:min-w-0 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-5">
          {budgetCents === null ? (
            <p className="card p-6 text-sm text-muted" data-testid="budget-hint">
              Defina MONTHLY_BUDGET no .env.local para acompanhar uma meta mensal.
            </p>
          ) : (
            <BudgetCard
              spentCents={spent}
              budgetCents={budgetCents}
              projectedCents={projection.projectedCents}
              projectionReliable={projection.reliable}
              month={selectedMonth}
              now={now}
            />
          )}
          <InsightList insights={insights} />
        </div>
        <div className="flex flex-col gap-5">
          <TopMerchants expenses={monthExpenses} />
          <CategoryChangeList changes={changes} />
        </div>
      </div>
    </Shell>
  );
}
