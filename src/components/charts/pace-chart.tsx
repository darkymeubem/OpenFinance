import { cumulativeByDay } from "@/domain/charts";
import { daysInMonth, elapsedDays } from "@/domain/months";
import type { Expense, MonthKey } from "@/domain/expense";
import { formatBRL, formatBRLCompact, formatMonthLong } from "@/lib/format";

interface PaceChartProps {
  /** Todas as despesas. */
  expenses: readonly Expense[];
  month: MonthKey;
  previousMonth: MonthKey;
  now: Date;
}

const BASE_TICKS = [1, 8, 15, 22, 29];
const PAD_Y = 6;

function ticksFor(days: number): number[] {
  const ticks = BASE_TICKS.filter((d) => d <= days);
  if (days < 29 && days - ticks.at(-1)! >= 4) ticks.push(days);
  return ticks;
}

export function PaceChart({ expenses, month, previousMonth, now }: PaceChartProps) {
  const upTo = elapsedDays(month, now);
  const current = cumulativeByDay(expenses, month, upTo);
  const previous = cumulativeByDay(expenses, previousMonth);
  const axisDays = Math.max(daysInMonth(month), daysInMonth(previousMonth));
  const max = Math.max(...current, ...previous, 1);

  const currentLabel = formatMonthLong(month);
  const previousLabel = formatMonthLong(previousMonth);
  const spent = current.at(-1) ?? 0;
  const previousTotal = previous.at(-1) ?? 0;
  const previousAtPoint = previous[Math.min(upTo, previous.length) - 1] ?? 0;
  const diff = spent - previousAtPoint;
  const hasPrevious = previousTotal > 0;

  const x = (day: number) => ((day - 1) / (axisDays - 1)) * 100;
  const y = (cents: number) => PAD_Y + (1 - cents / max) * (100 - 2 * PAD_Y);
  const points = (values: readonly number[]) =>
    values.map((v, i) => `${x(i + 1).toFixed(2)},${y(v).toFixed(2)}`).join(" ");

  let summary: string;
  if (upTo === 0) {
    summary = `${currentLabel} ainda não começou.`;
  } else if (!hasPrevious) {
    summary = `Até o dia ${upTo}: ${formatBRL(spent)} — sem gastos em ${previousLabel} para comparar.`;
  } else if (diff === 0) {
    summary = `Até o dia ${upTo}: ${formatBRL(spent)} — o mesmo que no mesmo ponto de ${previousLabel}.`;
  } else {
    summary = `Até o dia ${upTo}: ${formatBRL(spent)} — ${formatBRL(Math.abs(diff))} a ${diff < 0 ? "menos" : "mais"} que no mesmo ponto de ${previousLabel}.`;
  }

  const ariaLabel =
    upTo === 0
      ? `Gasto acumulado por dia. ${currentLabel} ainda não começou; ${previousLabel} fechou em ${formatBRL(previousTotal)}.`
      : `Gasto acumulado por dia. ${currentLabel}: ${formatBRL(spent)} até o dia ${upTo}. ${previousLabel}: ${formatBRL(previousAtPoint)} até o mesmo dia e ${formatBRL(previousTotal)} no mês todo.`;

  const ticks = ticksFor(axisDays);

  return (
    <section aria-labelledby="pace-heading" className="card p-6 lg:p-8">
      <h2 id="pace-heading" className="text-sm text-muted">
        Ritmo de gastos
      </h2>
      <p className="tabular mt-2 text-[15px]">{summary}</p>

      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-0.5 w-5 rounded-full bg-ink" />
          <span className="first-letter:uppercase">{currentLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-5 border-t-2 border-dashed"
            style={{ borderColor: "var(--muted)" }}
          />
          <span className="first-letter:uppercase">{previousLabel}</span>
        </span>
      </p>

      <div className="relative mx-3 mt-4 h-40 lg:h-56">
        <span
          aria-hidden="true"
          className="tabular absolute right-0 top-0 -translate-y-full pb-1 text-[11px] text-muted"
        >
          {formatBRLCompact(max)}
        </span>
        <svg
          role="img"
          aria-label={ariaLabel}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          {[0, 0.5, 1].map((f) => (
            <line
              key={f}
              x1="0"
              x2="100"
              y1={y(max * f)}
              y2={y(max * f)}
              vectorEffect="non-scaling-stroke"
              strokeDasharray="2 4"
              style={{
                stroke: "color-mix(in srgb, var(--muted) 40%, transparent)",
                strokeWidth: 1,
              }}
            />
          ))}
          {previous.length > 0 && hasPrevious ? (
            <polyline
              points={points(previous)}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="5 5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ stroke: "var(--muted)", strokeWidth: 2 }}
            />
          ) : null}
          {current.length > 0 ? (
            <polyline
              points={points(current)}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ stroke: "var(--ink)", strokeWidth: 2.5 }}
            />
          ) : null}
        </svg>
        {current.length > 0 ? (
          <span
            aria-hidden="true"
            className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-[var(--surface)]"
            style={{ left: `${x(upTo)}%`, top: `${y(spent)}%` }}
          />
        ) : null}
      </div>

      <div aria-hidden="true" className="relative mx-3 mt-2 h-4 text-[11px] text-muted">
        {ticks.map((d) => (
          <span
            key={d}
            className="tabular absolute -translate-x-1/2"
            style={{ left: `${x(d)}%` }}
          >
            {d}
          </span>
        ))}
      </div>
    </section>
  );
}
