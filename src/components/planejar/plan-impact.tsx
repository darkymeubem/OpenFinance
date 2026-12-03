import type { MonthKey } from "@/domain/expense";
import type { PlanImpact as Impact } from "@/domain/plans";
import { formatBRL, formatMonthLong } from "@/lib/format";
import { Icon } from "@/components/icons";

const COLORS = {
  ok: "var(--cat-mercado)",
  atencao: "var(--cat-alimentacao)",
  estourou: "var(--cat-saude)",
} as const;

const LABELS = {
  ok: "Cabe na meta",
  atencao: "Perto do limite",
  estourou: "Estoura a meta",
} as const;

export function PlanImpact({ impact, month }: { impact: Impact; month: MonthKey }) {
  const { budget } = impact;
  const base = budget?.budgetCents ?? Math.max(impact.committedCents, 1);
  const spentWidth = Math.min(impact.spentCents / base, 1) * 100;
  const plannedWidth = Math.min(impact.plannedCents / base, 1 - spentWidth / 100) * 100;
  const color = budget ? COLORS[budget.status] : "var(--accent)";

  return (
    <section
      aria-labelledby="impact-heading"
      className="card p-6"
      data-testid="plan-impact"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="impact-heading"
          className="flex items-center gap-2 text-base font-semibold"
        >
          <Icon name="target" className="size-5 text-muted" />
          Impacto em {formatMonthLong(month)}
        </h2>
        {budget && (
          <span
            className="rounded-full px-3 py-1 text-xs font-medium"
            style={{
              color,
              background: `color-mix(in srgb, ${color} 16%, transparent)`,
            }}
          >
            {LABELS[budget.status]}
          </span>
        )}
      </div>

      <p className="tabular mt-4 text-3xl leading-none font-light tracking-tight">
        {formatBRL(impact.committedCents)}
        {budget && (
          <span className="text-base text-muted">
            {" "}
            de {formatBRL(budget.budgetCents)}
          </span>
        )}
      </p>
      <p className="mt-2 text-sm text-muted">gasto real + planejado</p>

      <div
        aria-hidden="true"
        className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-track"
      >
        <div className="h-full" style={{ width: `${spentWidth}%`, background: color }} />
        <div
          className="h-full opacity-45"
          style={{ width: `${plannedWidth}%`, background: color }}
        />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
        <div>
          <dt className="text-muted">Já gasto</dt>
          <dd className="tabular mt-1 font-medium">{formatBRL(impact.spentCents)}</dd>
        </div>
        <div>
          <dt className="text-muted">Planejado</dt>
          <dd className="tabular mt-1 font-medium" data-testid="planned-total">
            {formatBRL(impact.plannedCents)}
          </dd>
        </div>
      </dl>

      {budget ? (
        <p className="mt-4 text-sm" data-testid="impact-message">
          {impact.overflowCents > 0 ? (
            <>
              <span className="font-medium" style={{ color: COLORS.estourou }}>
                Passa {formatBRL(impact.overflowCents)} da meta.
              </span>{" "}
              {impact.suggestedCut
                ? `Adiar "${impact.suggestedCut.name}" (${formatBRL(impact.suggestedCut.amountCents)}) resolve.`
                : "Nenhum item sozinho resolve: adie mais de um ou reduza valores."}
            </>
          ) : (
            <span className="text-muted">
              Depois de tudo, sobram{" "}
              <span className="font-medium text-ink">
                {formatBRL(budget.remainingCents)}
              </span>{" "}
              da meta.
            </span>
          )}
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Defina MONTHLY_BUDGET no .env.local para comparar com uma meta.
        </p>
      )}
    </section>
  );
}
