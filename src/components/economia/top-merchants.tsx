import type { Expense } from "@/domain/expense";
import { topMerchants } from "@/domain/insights";
import { formatBRL } from "@/lib/format";
import { categoryColor } from "@/lib/categories";
import { CategoryBadge } from "@/components/category-badge";

export function TopMerchants({
  expenses,
  limit = 5,
}: {
  expenses: readonly Expense[];
  limit?: number;
}) {
  const merchants = topMerchants(expenses, limit);
  const max = merchants[0]?.totalCents ?? 0;

  return (
    <section aria-labelledby="merchants-heading" className="card p-6">
      <h2 id="merchants-heading" className="text-base font-semibold">
        Onde você mais gasta
      </h2>
      {merchants.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nenhuma compra neste mês.</p>
      ) : (
        <ol className="mt-3">
          {merchants.map((m, index) => (
            <li
              key={m.merchant}
              className="flex min-h-[64px] items-center gap-3 border-b border-line py-3 last:border-b-0"
            >
              <span className="tabular w-5 shrink-0 text-sm text-muted">
                {index + 1}º
              </span>
              <CategoryBadge category={m.category} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-[15px] font-medium">{m.merchant}</p>
                  <p className="tabular shrink-0 text-[15px] font-medium">
                    {formatBRL(m.totalCents)}
                  </p>
                </div>
                <p className="text-xs text-muted">
                  {m.count} {m.count === 1 ? "compra" : "compras"} ·{" "}
                  {Math.round(m.share * 100)}% do mês
                </p>
                <div
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-track"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${max === 0 ? 0 : (m.totalCents / max) * 100}%`,
                      background: categoryColor(m.category),
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
