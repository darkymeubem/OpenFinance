import type { MonthKey } from "@/domain/expense";
import { formatBRL, formatMonthLong } from "@/lib/format";
import { TickGauge } from "./tick-gauge";

interface SummaryCardProps {
  month: MonthKey;
  previousMonth: MonthKey;
  totalCents: number;
  purchaseCount: number;
  /** Variação em relação ao mês anterior; null quando o mês anterior não tem gastos. */
  changePercent: number | null;
}

const Strong = ({ children }: { children: React.ReactNode }) => (
  <span className="font-medium text-ink">{children}</span>
);

function ChangeNote({
  changePercent,
  previousMonth,
}: Pick<SummaryCardProps, "changePercent" | "previousMonth">) {
  const previous = formatMonthLong(previousMonth);
  if (changePercent === null) return <>Sem gastos em {previous} para comparar</>;
  const rounded = Math.round(Math.abs(changePercent));
  if (rounded === 0) return <>Igual a {previous}</>;
  return (
    <>
      <Strong>
        {rounded}% {changePercent > 0 ? "a mais" : "a menos"}
      </Strong>{" "}
      que em {previous}
    </>
  );
}

export function SummaryCard(props: SummaryCardProps) {
  const { month, totalCents, purchaseCount, changePercent } = props;
  const ratio = changePercent === null ? null : 1 + changePercent / 100;

  return (
    <section
      aria-labelledby="total-heading"
      className="card card-glow px-6 pt-7 pb-14 lg:px-10 lg:pt-9 lg:pb-16"
    >
      <h2
        id="total-heading"
        className="text-center text-sm text-muted first-letter:uppercase"
      >
        Total em {formatMonthLong(month)}
      </h2>
      <p
        className="tabular mt-2 text-center text-[44px] leading-none font-light tracking-tight lg:text-6xl"
        data-testid="month-total"
      >
        {formatBRL(totalCents)}
      </p>
      <p className="mx-auto mt-3 max-w-xs text-center text-sm lg:max-w-md lg:text-base leading-snug text-muted">
        <Strong>
          {purchaseCount} {purchaseCount === 1 ? "compra" : "compras"}
        </Strong>{" "}
        · <ChangeNote {...props} />
      </p>
      <div className="mt-5">
        <TickGauge ratio={ratio} />
      </div>
    </section>
  );
}
