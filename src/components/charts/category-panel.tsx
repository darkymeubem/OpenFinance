import { totalsByCategory, type CategoryTotal } from "@/domain/aggregations";
import { layoutBubbles, parseCategoryView } from "@/domain/charts";
import type { Expense } from "@/domain/expense";
import { categoryColor } from "@/lib/categories";
import { formatBRL, formatBRLCompact } from "@/lib/format";
import { buildHref, type Query } from "@/lib/query";
import { CategoryBadge } from "../category-badge";
import { ViewToggle } from "./view-toggle";

interface CategoryPanelProps {
  /** Só as despesas do mês exibido. */
  expenses: readonly Expense[];
  query: Query;
}

export function CategoryPanel({ expenses, query }: CategoryPanelProps) {
  const view = parseCategoryView(query.vista);
  const categories = totalsByCategory(expenses);
  const viewHref = (v: "barras" | "bolhas") =>
    buildHref("/", { ...query, vista: v === "barras" ? undefined : v });

  return (
    <section aria-labelledby="categories-heading" className="card p-6 lg:p-8">
      <div className="flex items-center justify-between gap-3">
        <h2 id="categories-heading" className="text-sm text-muted">
          Por categoria
        </h2>
        {categories.length > 0 ? (
          <ViewToggle
            label="Vista das categorias"
            options={[
              { label: "Barras", href: viewHref("barras"), active: view === "barras" },
              { label: "Bolhas", href: viewHref("bolhas"), active: view === "bolhas" },
            ]}
          />
        ) : null}
      </div>
      {categories.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nenhum gasto neste mês.</p>
      ) : view === "bolhas" ? (
        <Bubbles categories={categories} />
      ) : (
        <Bars categories={categories} />
      )}
    </section>
  );
}

function Bars({ categories }: { categories: readonly CategoryTotal[] }) {
  return (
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
  );
}

// Largura aproximada de um caractere (em unidades do viewBox) para decidir o que cabe.
const CHAR_W = { name: 6.6, value: 6.2 };

function Bubbles({ categories }: { categories: readonly CategoryTotal[] }) {
  const layout = layoutBubbles(
    categories.map((c) => ({ key: c.category, value: c.totalCents })),
  );
  const byCategory = new Map(categories.map((c) => [c.category, c]));
  const summary = categories
    .map((c) => `${c.category}: ${formatBRL(c.totalCents)}`)
    .join("; ");

  return (
    <>
      <svg
        role="img"
        aria-label={`Gasto por categoria em bolhas proporcionais ao valor. ${summary}.`}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="mx-auto mt-5 block h-auto w-full max-w-md"
      >
        {layout.bubbles.map((b) => {
          const c = byCategory.get(b.key)!;
          const color = categoryColor(b.key);
          const inner = b.r * 1.7;
          const full = formatBRL(c.totalCents);
          const compact = formatBRLCompact(c.totalCents);
          const value =
            inner >= full.length * CHAR_W.value
              ? full
              : inner >= compact.length * CHAR_W.value
                ? compact
                : null;
          const showName = b.r >= 26 && inner >= b.key.length * CHAR_W.name;
          const lines = [...(showName ? [b.key] : []), ...(value ? [value] : [])];
          return (
            <g key={b.key}>
              <title>{`${b.key}: ${full}`}</title>
              <circle
                cx={b.x}
                cy={b.y}
                r={b.r}
                style={{
                  fill: `color-mix(in srgb, ${color} 24%, transparent)`,
                  stroke: color,
                  strokeWidth: 1.5,
                }}
              />
              {lines.map((line, i) => (
                <text
                  key={line}
                  x={b.x}
                  y={b.y + (i - (lines.length - 1) / 2) * 15}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={i === 0 && showName ? 12 : 11}
                  fontWeight={i === 0 && showName ? 500 : 400}
                  style={{ fill: "var(--ink)", fontVariantNumeric: "tabular-nums" }}
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      <ul className="mt-5 flex flex-col gap-2.5 text-[15px]">
        {categories.map((c) => (
          <li key={c.category} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full border"
              style={{
                borderColor: categoryColor(c.category),
                background: `color-mix(in srgb, ${categoryColor(c.category)} 24%, transparent)`,
              }}
            />
            <span className="min-w-0 flex-1 truncate font-medium">{c.category}</span>
            <span className="tabular">
              {formatBRL(c.totalCents)}{" "}
              <span className="text-muted">{Math.round(c.share * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
