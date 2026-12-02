import type { CategoryTotal } from "@/domain/aggregations";
import { categoryColor } from "@/lib/categories";
import { formatBRL } from "@/lib/format";
import { CategoryBadge } from "./category-badge";

export function CategoryBreakdown({
  categories,
}: {
  categories: readonly CategoryTotal[];
}) {
  return (
    <section aria-labelledby="categories-heading" className="card p-6">
      <h2 id="categories-heading" className="text-sm text-muted">
        Por categoria
      </h2>
      {categories.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nenhum gasto neste mês.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-5">
          {categories.map((c) => (
            <li key={c.category} className="flex items-center gap-3">
              <CategoryBadge category={c.category} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3 text-[15px]">
                  <span className="font-medium">{c.category}</span>
                  <span className="tabular">
                    {formatBRL(c.totalCents)}{" "}
                    <span className="text-muted">{Math.round(c.share * 100)}%</span>
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-2 h-1 overflow-hidden rounded-full bg-track"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(c.share * 100, 2)}%`,
                      background: categoryColor(c.category),
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
