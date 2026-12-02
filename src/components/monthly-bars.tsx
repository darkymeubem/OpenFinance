import Link from "next/link";
import type { MonthTotal } from "@/domain/aggregations";
import type { MonthKey } from "@/domain/expense";
import {
  formatBRL,
  formatBRLCompact,
  formatMonthLong,
  formatMonthShort,
} from "@/lib/format";
import { withMonth } from "@/lib/month-selection";

interface MonthlyBarsProps {
  months: readonly MonthTotal[];
  selected: MonthKey;
  current: MonthKey;
}

const BAR_AREA_PX = 112;

export function MonthlyBars({ months, selected, current }: MonthlyBarsProps) {
  const max = Math.max(...months.map((m) => m.totalCents), 1);
  return (
    <section aria-labelledby="evolution-heading" className="rounded-3xl bg-surface p-5">
      <h2 id="evolution-heading" className="text-base font-semibold">
        Evolução mensal
      </h2>
      <ul className="mt-4 flex items-end gap-2">
        {months.map((m) => {
          const isSelected = m.month === selected;
          const height =
            m.totalCents === 0 ? 4 : Math.max((m.totalCents / max) * BAR_AREA_PX, 8);
          return (
            <li key={m.month} className="min-w-0 flex-1">
              <Link
                href={withMonth("/", m.month, current)}
                scroll={false}
                aria-label={`${formatMonthLong(m.month)}: ${formatBRL(m.totalCents)}`}
                aria-current={isSelected ? "true" : undefined}
                className="flex flex-col items-center gap-1"
              >
                <span className="tabular text-[11px] text-muted">
                  {formatBRLCompact(m.totalCents)}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-full rounded-lg ${isSelected ? "bg-accent" : "bg-line"}`}
                  style={{ height }}
                />
                <span
                  className={`text-xs capitalize ${isSelected ? "font-semibold" : "text-muted"}`}
                >
                  {formatMonthShort(m.month)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
