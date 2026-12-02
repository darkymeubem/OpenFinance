import Link from "next/link";
import type { MonthKey } from "@/domain/expense";
import { formatMonthChip, formatMonthLong } from "@/lib/format";
import { withMonth } from "@/lib/month-selection";

interface MonthPickerProps {
  months: readonly MonthKey[];
  selected: MonthKey;
  current: MonthKey;
  path: string;
}

export function MonthPicker({ months, selected, current, path }: MonthPickerProps) {
  return (
    <nav aria-label="Mês">
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {months.map((month) => {
          const isSelected = month === selected;
          return (
            <li key={month} className="shrink-0">
              <Link
                href={withMonth(path, month, current)}
                aria-current={isSelected ? "true" : undefined}
                aria-label={formatMonthLong(month)}
                scroll={false}
                className={`flex min-h-11 items-center rounded-full px-4 text-sm font-medium capitalize ${
                  isSelected
                    ? "bg-accent text-surface"
                    : "border border-line bg-surface text-ink"
                }`}
              >
                {formatMonthChip(month)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
