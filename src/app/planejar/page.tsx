import { expensesOfMonth, sumCents } from "@/domain/aggregations";
import { monthRange, shiftMonth, TIME_ZONE } from "@/domain/months";
import { planImpact, planMonth, plansOfMonth } from "@/domain/plans";
import { readPlans } from "@/data/plan-store";
import { MonthPicker } from "@/components/month-picker";
import { PlanForm } from "@/components/planejar/plan-form";
import { PlanImpact } from "@/components/planejar/plan-impact";
import { PlanList } from "@/components/planejar/plan-list";
import { Shell } from "@/components/shell";
import { loadConfig } from "@/lib/config";
import { loadMonthView } from "@/lib/load-month-view";
import { resolveMonth } from "@/lib/month-selection";
import { firstParam, type RawQuery } from "@/lib/query";

export const dynamic = "force-dynamic";

/** Quantos meses à frente o seletor mostra. */
const MONTHS_AHEAD = 5;

export default async function PlanejarPage({
  searchParams,
}: {
  searchParams: Promise<RawQuery>;
}) {
  const raw = await searchParams;
  const { expenses, currentMonth, demo } = await loadMonthView(undefined);
  const plans = await readPlans();

  // Do mês atual até alguns meses à frente, mais qualquer mês que já tenha plano.
  const months = [
    ...new Set([
      ...monthRange(currentMonth, shiftMonth(currentMonth, MONTHS_AHEAD)),
      ...plans.map(planMonth),
    ]),
  ].sort();
  const selectedMonth = resolveMonth(firstParam(raw.mes), months, currentMonth);

  const monthPlans = plansOfMonth(plans, selectedMonth);
  const impact = planImpact({
    spentCents: sumCents(expensesOfMonth(expenses, selectedMonth)),
    budgetCents: loadConfig().monthlyBudgetCents,
    monthPlans,
  });

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(
    new Date(),
  );
  const defaultDate = selectedMonth === currentMonth ? today : `${selectedMonth}-01`;

  return (
    <Shell
      title="Planejar"
      active="planejar"
      month={selectedMonth}
      currentMonth={currentMonth}
      demo={demo}
    >
      <MonthPicker
        months={months}
        selected={selectedMonth}
        current={currentMonth}
        path="/planejar"
      />
      <div className="grid grid-cols-1 gap-5 *:min-w-0 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-5">
          <PlanImpact impact={impact} month={selectedMonth} />
          <PlanForm
            month={selectedMonth}
            defaultDate={defaultDate}
            error={firstParam(raw.erro)?.slice(0, 120)}
          />
        </div>
        <PlanList plans={monthPlans} month={selectedMonth} />
      </div>
    </Shell>
  );
}
