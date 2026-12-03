import type { MonthKey } from "@/domain/expense";
import { monthKeyOf } from "@/domain/months";
import {
  budgetProgress,
  dailyAllowance,
  MIN_PROJECTION_DAYS,
  type BudgetStatus,
} from "@/domain/insights";
import { formatBRL, formatMonthLong } from "@/lib/format";
import { Icon } from "@/components/icons";

interface BudgetCardProps {
  spentCents: number;
  budgetCents: number;
  projectedCents: number;
  /** false nos primeiros dias do mês: a projeção seria enganosa e não é exibida. */
  projectionReliable?: boolean;
  month: MonthKey;
  now: Date;
}

const STATUS: Record<BudgetStatus, { color: string; label: string }> = {
  ok: { color: "var(--cat-mercado)", label: "Dentro da meta" },
  atencao: { color: "var(--cat-alimentacao)", label: "Perto do limite" },
  estourou: { color: "var(--cat-saude)", label: "Meta estourada" },
};

export function BudgetCard({
  spentCents,
  budgetCents,
  projectedCents,
  projectionReliable = true,
  month,
  now,
}: BudgetCardProps) {
  const { ratio, remainingCents, status } = budgetProgress(spentCents, budgetCents);
  const { color, label } = STATUS[status];
  const isCurrent = monthKeyOf(now) === month;
  const isPast = month < monthKeyOf(now);
  const allowance = dailyAllowance(budgetCents, spentCents, month, now);
  const width = Math.min(Math.max(Number.isFinite(ratio) ? ratio : 1, 0), 1) * 100;

  return (
    <section
      aria-labelledby="budget-heading"
      className="card p-6"
      data-testid="budget-card"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="budget-heading"
          className="flex items-center gap-2 text-base font-semibold"
        >
          <Icon name="target" className="size-5 text-muted" />
          Meta do mês
        </h2>
        <span
          className="rounded-full px-3 py-1 text-xs font-medium"
          style={{ color, background: `color-mix(in srgb, ${color} 16%, transparent)` }}
        >
          {label}
        </span>
      </div>
      <p className="tabular mt-4 text-3xl leading-none font-light tracking-tight">
        {formatBRL(spentCents)}{" "}
        <span className="text-base text-muted">de {formatBRL(budgetCents)}</span>
      </p>
      <div
        aria-hidden="true"
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-track"
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${width}%`, background: color }}
        />
      </div>
      <p className="mt-3 text-sm text-muted">
        <span className="font-medium text-ink">
          {remainingCents >= 0
            ? `${isPast ? "Sobraram" : "Faltam"} ${formatBRL(remainingCents)}`
            : `Passou ${formatBRL(-remainingCents)} da meta`}
        </span>{" "}
        · {Math.round((Number.isFinite(ratio) ? ratio : 1) * 100)}% da meta de{" "}
        {formatMonthLong(month)}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
        <div>
          <dt className="text-muted">
            {isPast ? "Fechamento" : "Projeção de fechamento"}
          </dt>
          {projectionReliable ? (
            <dd className="tabular mt-1 font-medium">{formatBRL(projectedCents)}</dd>
          ) : (
            <dd className="mt-1 text-muted">
              Disponível após {MIN_PROJECTION_DAYS} dias
            </dd>
          )}
        </div>
        {isCurrent && (
          <div>
            <dt className="text-muted">Pode gastar por dia</dt>
            <dd className="tabular mt-1 font-medium">{formatBRL(allowance)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
