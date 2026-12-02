import type { Expense } from "@/domain/expense";
import { dayKeyOf } from "@/domain/months";
import { categoryColor } from "@/lib/categories";
import { formatBRL, formatDayHeading, formatTime } from "@/lib/format";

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
    return (
      <p className="rounded-3xl bg-surface p-5 text-sm text-muted">
        Nenhuma compra neste mês.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {groupByDay(expenses).map(({ day, items }) => (
        <section key={day} aria-label={formatDayHeading(items[0]!.date)}>
          <h3 className="px-1 pb-2 text-xs font-semibold tracking-wide text-muted uppercase">
            {formatDayHeading(items[0]!.date)}
          </h3>
          <ul className="overflow-hidden rounded-3xl bg-surface">
            {items.map((e) => (
              <li
                key={e.id}
                className="flex min-h-16 items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className="size-3 shrink-0 rounded-full"
                  style={{ background: categoryColor(e.category) }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium">{e.merchant}</p>
                  <p className="truncate text-xs text-muted">
                    {e.category} · {formatTime(e.date)}
                    {e.card ? ` · ${e.card}` : ""}
                  </p>
                </div>
                <p className="tabular shrink-0 text-[15px] font-semibold">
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
