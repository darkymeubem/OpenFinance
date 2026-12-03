import Link from "next/link";
import { monthlyTotals, selectableMonths } from "@/domain/aggregations";
import { monthWindow, parseRange } from "@/domain/charts";
import type { Expense, MonthKey } from "@/domain/expense";
import {
  formatBRL,
  formatBRLCompact,
  formatMonthLong,
  formatMonthShort,
} from "@/lib/format";
import { buildHref, type Query } from "@/lib/query";
import { ViewToggle } from "./view-toggle";

interface MonthlyEvolutionProps {
  /** Todas as despesas (a janela de meses é escolhida aqui). */
  expenses: readonly Expense[];
  selected: MonthKey;
  current: MonthKey;
  query: Query;
}

const GUIDE = "color-mix(in srgb, var(--muted) 40%, transparent)";
const IDLE_BAR = "color-mix(in srgb, var(--ink) 20%, transparent)";

export function MonthlyEvolution({
  expenses,
  selected,
  current,
  query,
}: MonthlyEvolutionProps) {
  const range = parseRange(query.meses);
  const totals = new Map(monthlyTotals(expenses).map((t) => [t.month, t.totalCents]));
  const months = monthWindow(selected, current, range).map((month) => ({
    month,
    totalCents: totals.get(month) ?? 0,
  }));
  // A janela de 12 meses pode incluir meses sem dados nem seleção possível: esses não viram link.
  const available = new Set(selectableMonths(expenses, current));
  const max = Math.max(...months.map((m) => m.totalCents), 1);
  const hrefFor = (month: MonthKey) =>
    buildHref("/", { ...query, mes: month === current ? undefined : month });
  const rangeHref = (r: 6 | 12) =>
    buildHref("/", { ...query, meses: r === 6 ? undefined : String(r) });
  const selectedTotal = months.find((m) => m.month === selected)?.totalCents ?? 0;

  return (
    <section aria-labelledby="evolution-heading" className="card p-6 lg:p-8">
      <div className="flex items-center justify-between gap-3">
        <h2 id="evolution-heading" className="text-sm text-muted">
          Evolução mensal
        </h2>
        <ViewToggle
          label="Período do gráfico"
          options={[
            { label: "6 meses", href: rangeHref(6), active: range === 6 },
            { label: "12 meses", href: rangeHref(12), active: range === 12 },
          ]}
        />
      </div>
      <p className="sr-only">
        {formatMonthLong(selected)}: {formatBRL(selectedTotal)}. Cada barra com dados é um
        link para o mês.
      </p>
      <div className="no-scrollbar -mx-2 mt-4 overflow-x-auto px-2">
        <ul className="flex min-w-full gap-1 lg:gap-2">
          {months.map((m) => {
            const isSelected = m.month === selected;
            const pct = (m.totalCents / max) * 80;
            const barHeight = m.totalCents === 0 ? "4px" : `max(8px, ${pct}%)`;
            const body = (
              <>
                <span className="relative block h-40 w-full lg:h-56">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-1/2 hidden border-l border-dotted lg:block"
                    style={{ borderColor: GUIDE }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 w-5 -translate-x-1/2 rounded-full lg:w-7"
                    style={{
                      height: barHeight,
                      background: isSelected ? "var(--ink)" : IDLE_BAR,
                    }}
                  />
                  {isSelected ? (
                    <span
                      aria-hidden="true"
                      className="tabular absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2 py-0.5 text-[11px] font-medium text-surface"
                      style={{
                        bottom: `calc(${m.totalCents === 0 ? "4px" : barHeight} + 6px)`,
                      }}
                    >
                      {formatBRLCompact(m.totalCents)}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`text-xs capitalize ${isSelected ? "font-medium text-ink" : "text-muted"}`}
                >
                  {formatMonthShort(m.month)}
                </span>
              </>
            );
            const column = "flex min-h-11 flex-col items-center gap-2";
            return (
              <li key={m.month} className="min-w-11 flex-1 basis-0">
                {available.has(m.month) ? (
                  <Link
                    href={hrefFor(m.month)}
                    scroll={false}
                    aria-label={`${formatMonthLong(m.month)}: ${formatBRL(m.totalCents)}`}
                    aria-current={isSelected ? "true" : undefined}
                    className={column}
                  >
                    {body}
                  </Link>
                ) : (
                  <div className={`${column} opacity-50`}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
