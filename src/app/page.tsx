import Link from "next/link";
import { expensesOfMonth, percentChange, sumCents } from "@/domain/aggregations";
import { sortExpenses } from "@/domain/history";
import { projectMonthEnd } from "@/domain/insights";
import { shiftMonth } from "@/domain/months";
import { CategoryPanel } from "@/components/charts/category-panel";
import { MonthComparison } from "@/components/charts/month-comparison";
import { MonthlyEvolution } from "@/components/charts/monthly-evolution";
import { PaceChart } from "@/components/charts/pace-chart";
import { BudgetCard } from "@/components/economia/budget-card";
import { TopMerchants } from "@/components/economia/top-merchants";
import { ExpenseList } from "@/components/expense-list";
import { KpiCards } from "@/components/kpi-cards";
import { MonthPicker } from "@/components/month-picker";
import { Shell } from "@/components/shell";
import { SummaryCard } from "@/components/summary-card";
import { loadConfig } from "@/lib/config";
import { formatMonthLong } from "@/lib/format";
import { loadMonthView } from "@/lib/load-month-view";
import { withMonth } from "@/lib/month-selection";
import { flattenQuery, type RawQuery } from "@/lib/query";

export const dynamic = "force-dynamic";

const RECENT_COUNT = 5;

export default async function ResumoPage({
  searchParams,
}: {
  searchParams: Promise<RawQuery>;
}) {
  const query = flattenQuery(await searchParams);
  const view = await loadMonthView(query.mes);
  const { expenses, months, currentMonth, selectedMonth, demo } = view;
  const { monthlyBudgetCents } = loadConfig();
  const now = new Date();

  const monthExpenses = expensesOfMonth(expenses, selectedMonth);
  const previousMonth = shiftMonth(selectedMonth, -1);
  const previousExpenses = expensesOfMonth(expenses, previousMonth);
  const total = sumCents(monthExpenses);
  const projection = projectMonthEnd(expenses, selectedMonth, now);
  const previousTotal = sumCents(previousExpenses);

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

      <div className="grid grid-cols-1 gap-4 *:min-w-0 lg:grid-cols-12">
        <div
          className={
            monthlyBudgetCents === null ? "lg:col-span-12" : "lg:col-span-5 lg:*:h-full"
          }
        >
          <SummaryCard
            month={selectedMonth}
            previousMonth={previousMonth}
            totalCents={total}
            purchaseCount={monthExpenses.length}
            changePercent={percentChange(total, previousTotal)}
          />
        </div>

        {monthlyBudgetCents !== null && (
          <div className="lg:col-span-7 lg:*:h-full">
            <BudgetCard
              spentCents={total}
              budgetCents={monthlyBudgetCents}
              projectedCents={projection.projectedCents}
              projectionReliable={projection.reliable}
              month={selectedMonth}
              now={now}
            />
          </div>
        )}

        <div className="lg:col-span-12">
          <KpiCards expenses={monthExpenses} month={selectedMonth} now={now} />
        </div>

        <div className="lg:col-span-8 lg:*:h-full">
          <MonthlyEvolution
            expenses={expenses}
            selected={selectedMonth}
            current={currentMonth}
            query={query}
          />
        </div>
        <div className="lg:col-span-4 lg:*:h-full">
          <CategoryPanel expenses={monthExpenses} query={query} />
        </div>

        <div className="lg:col-span-6 lg:*:h-full">
          <PaceChart
            expenses={expenses}
            month={selectedMonth}
            previousMonth={previousMonth}
            now={now}
          />
        </div>
        <div className="lg:col-span-6 lg:*:h-full">
          <MonthComparison
            current={monthExpenses}
            previous={previousExpenses}
            currentLabel={formatMonthLong(selectedMonth)}
            previousLabel={formatMonthLong(previousMonth)}
          />
        </div>

        <div className="lg:col-span-5 lg:*:h-full">
          <TopMerchants expenses={monthExpenses} />
        </div>
        <section
          aria-labelledby="recent-heading"
          className="flex flex-col gap-2 lg:col-span-7"
        >
          <div className="flex items-baseline justify-between px-1">
            <h2 id="recent-heading" className="text-sm text-muted">
              Últimas compras
            </h2>
            <Link
              href={withMonth("/historico", selectedMonth, currentMonth)}
              className="flex min-h-11 items-center text-sm font-medium text-accent"
            >
              Ver todas
            </Link>
          </div>
          <ExpenseList
            expenses={sortExpenses(monthExpenses, "recentes").slice(0, RECENT_COUNT)}
          />
        </section>
      </div>
    </Shell>
  );
}
