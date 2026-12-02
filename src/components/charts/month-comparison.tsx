import { categoryComparison } from "@/domain/charts";
import type { Expense } from "@/domain/expense";
import { categoryColor } from "@/lib/categories";
import { formatBRL } from "@/lib/format";
import { Icon } from "../icons";

interface MonthComparisonProps {
  current: readonly Expense[];
  previous: readonly Expense[];
  currentLabel: string;
  previousLabel: string;
}

const PREVIOUS_BAR = "color-mix(in srgb, var(--ink) 22%, transparent)";

/** "+R$ 42,00" / "−R$ 18,00" / "sem variação", sempre com texto (e ícone quando há variação). */
function Delta({ cents }: { cents: number }) {
  if (cents === 0) return <span className="text-muted">sem variação</span>;
  const more = cents > 0;
  return (
    <span
      className={`tabular inline-flex items-center gap-1 whitespace-nowrap ${more ? "font-medium text-accent" : "text-muted"}`}
    >
      <Icon name={more ? "arrow-up" : "arrow-down"} className="size-3.5" />
      <span className="sr-only">{more ? "a mais: " : "a menos: "}</span>
      {more ? "+" : "−"}
      {formatBRL(Math.abs(cents))}
    </span>
  );
}

export function MonthComparison({
  current,
  previous,
  currentLabel,
  previousLabel,
}: MonthComparisonProps) {
  const rows = categoryComparison(current, previous);
  const max = Math.max(...rows.flatMap((r) => [r.currentCents, r.previousCents]), 1);
  const totalDelta = rows.reduce((sum, r) => sum + r.deltaCents, 0);
  const previousEmpty = previous.length === 0;

  return (
    <section aria-labelledby="comparison-heading" className="card p-6 lg:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="comparison-heading" className="text-sm text-muted">
          Comparação com o mês anterior
        </h2>
        {rows.length > 0 ? <Delta cents={totalDelta} /> : null}
      </div>

      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          Sem gastos em {currentLabel} nem em {previousLabel} para comparar.
        </p>
      ) : (
        <>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2 w-4 rounded-full bg-ink" />
              {currentLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-4 rounded-full"
                style={{ background: PREVIOUS_BAR }}
              />
              {previousLabel}
            </span>
          </p>
          {previousEmpty ? (
            <p className="mt-2 text-xs text-muted">Sem gastos em {previousLabel}.</p>
          ) : null}
          <ul className="mt-5 flex flex-col gap-6">
            {rows.map((r) => (
              <li key={r.category}>
                <div className="flex items-center justify-between gap-3 text-[15px]">
                  <span className="flex min-w-0 items-center gap-2 font-medium">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: categoryColor(r.category) }}
                    />
                    <span className="truncate">{r.category}</span>
                  </span>
                  <Delta cents={r.deltaCents} />
                </div>
                <dl className="mt-2.5 flex flex-col gap-1.5 text-xs">
                  <Bar
                    label={currentLabel}
                    cents={r.currentCents}
                    max={max}
                    background="var(--ink)"
                  />
                  <Bar
                    label={previousLabel}
                    cents={r.previousCents}
                    max={max}
                    background={PREVIOUS_BAR}
                  />
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Bar({
  label,
  cents,
  max,
  background,
}: {
  label: string;
  cents: number;
  max: number;
  background: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <dt className="sr-only">{label}</dt>
      <dd className="m-0 flex min-w-0 flex-1 items-center gap-3">
        <span aria-hidden="true" className="h-2 min-w-0 flex-1">
          <span
            className="block h-full rounded-full"
            style={{
              width: `${cents === 0 ? 0 : Math.max((cents / max) * 100, 1.5)}%`,
              background,
            }}
          />
        </span>
        <span className="tabular w-24 shrink-0 text-right text-muted">
          {formatBRL(cents)}
        </span>
      </dd>
    </div>
  );
}
