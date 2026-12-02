import type { CategoryTotal } from "@/domain/aggregations";
import { categoryColor } from "@/lib/categories";
import { formatBRL } from "@/lib/format";

export function CategoryBreakdown({
  categories,
}: {
  categories: readonly CategoryTotal[];
}) {
  return (
    <section aria-labelledby="categories-heading" className="rounded-3xl bg-surface p-5">
      <h2 id="categories-heading" className="text-base font-semibold">
        Por categoria
      </h2>
      {categories.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nenhum gasto neste mês.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-4">
          {categories.map((c) => (
            <li key={c.category}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{c.category}</span>
                <span className="tabular">
                  {formatBRL(c.totalCents)}{" "}
                  <span className="text-muted">· {Math.round(c.share * 100)}%</span>
                </span>
              </div>
              <div
                aria-hidden="true"
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-line"
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(c.share * 100, 2)}%`,
                    background: categoryColor(c.category),
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
