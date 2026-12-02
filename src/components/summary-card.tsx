import type { MonthKey } from "@/domain/expense";
import { formatBRL, formatMonthLong } from "@/lib/format";

interface SummaryCardProps {
  month: MonthKey;
  previousMonth: MonthKey;
  totalCents: number;
  purchaseCount: number;
  /** Variação em relação ao mês anterior; null quando o mês anterior não tem gastos. */
  changePercent: number | null;
}

function ChangeNote({
  changePercent,
  previousMonth,
}: Pick<SummaryCardProps, "changePercent" | "previousMonth">) {
  if (changePercent === null) {
    return <span>Sem gastos em {formatMonthLong(previousMonth)} para comparar</span>;
  }
  const rounded = Math.round(Math.abs(changePercent));
  if (rounded === 0) return <span>Igual a {formatMonthLong(previousMonth)}</span>;
  return (
    <span>
      {rounded}% {changePercent > 0 ? "a mais" : "a menos"} que em{" "}
      {formatMonthLong(previousMonth)}
    </span>
  );
}

export function SummaryCard(props: SummaryCardProps) {
  const { month, totalCents, purchaseCount } = props;
  return (
    <section aria-labelledby="total-heading" className="rounded-3xl bg-accent-soft p-5">
      <h2
        id="total-heading"
        className="text-sm font-medium text-muted first-letter:uppercase"
      >
        Total em {formatMonthLong(month)}
      </h2>
      <p
        className="tabular mt-1 text-4xl font-semibold tracking-tight"
        data-testid="month-total"
      >
        {formatBRL(totalCents)}
      </p>
      <p className="mt-2 text-sm text-muted">
        {purchaseCount} {purchaseCount === 1 ? "compra" : "compras"} ·{" "}
        <ChangeNote {...props} />
      </p>
    </section>
  );
}
