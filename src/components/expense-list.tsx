import type { Expense } from "@/domain/expense";
import { dayKeyOf } from "@/domain/months";
import { formatBRL, formatDayHeading, formatTime } from "@/lib/format";
import { CategoryBadge } from "./category-badge";

function groupByDay(expenses: readonly Expense[]): { day: string; items: Expense[] }[] {
  const groups = new Map<string, Expense[]>();
  for (const e of expenses) {
    const key = dayKeyOf(e.date);
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  return [...groups.entries()].map(([day, items]) => ({ day, items }));
}

export function ExpenseList({ expenses }: { expenses: readonly Expense[] }) {
  if (expenses.length === 0) {
    return <p className="card p-6 text-sm text-muted">Nenhuma compra neste mês.</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {groupByDay(expenses).map(({ day, items }) => (
        <section key={day} aria-label={formatDayHeading(items[0]!.date)}>
          <h3 className="px-3 pb-2 text-xs text-muted first-letter:uppercase">
            {formatDayHeading(items[0]!.date)}
          </h3>
          <ul className="card overflow-hidden px-2">
            {items.map((e) => (
              <li
                key={e.id}
                className="flex min-h-[68px] items-center gap-3 border-b border-line px-3 py-3 last:border-b-0"
              >
                <CategoryBadge category={e.category} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium">{e.merchant}</p>
                  <p className="truncate text-xs text-muted">
                    {e.category} · {formatTime(e.date)}
                    {e.card ? ` · ${e.card}` : ""}
                  </p>
                </div>
                <p className="tabular shrink-0 text-[15px] font-medium">
                  {formatBRL(e.amountCents)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
