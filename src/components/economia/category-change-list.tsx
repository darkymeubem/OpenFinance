import type { CategoryChange } from "@/domain/insights";
import { formatBRL } from "@/lib/format";
import { Icon } from "@/components/icons";
import { CategoryBadge } from "@/components/category-badge";

function describe(change: CategoryChange): { text: string; up: boolean; flat: boolean } {
  const { deltaCents, deltaPercent } = change;
  if (deltaCents === 0) return { text: "Sem mudança", up: false, flat: true };
  const sign = deltaCents > 0 ? "+" : "-";
  const money = `${sign}${formatBRL(Math.abs(deltaCents))}`;
  const pct = deltaPercent === null ? "novo" : `${Math.round(Math.abs(deltaPercent))}%`;
  return {
    text: `${deltaCents > 0 ? "Subiu" : "Desceu"} ${pct} (${money})`,
    up: deltaCents > 0,
    flat: false,
  };
}

export function CategoryChangeList({ changes }: { changes: readonly CategoryChange[] }) {
  return (
    <section aria-labelledby="changes-heading" className="card p-6">
      <h2 id="changes-heading" className="text-base font-semibold">
        O que mudou vs mês anterior
      </h2>
      {changes.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Sem compras para comparar.</p>
      ) : (
        <ul className="mt-3">
          {changes.map((c) => {
            const d = describe(c);
            return (
              <li
                key={c.category}
                className="flex min-h-[64px] items-center gap-3 border-b border-line py-3 last:border-b-0"
              >
                <CategoryBadge category={c.category} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium">{c.category}</p>
                  <p className="tabular text-xs text-muted">
                    {formatBRL(c.currentCents)} · antes {formatBRL(c.previousCents)}
                  </p>
                </div>
                <p
                  className="flex shrink-0 items-center gap-1 text-sm font-medium"
                  style={{
                    color: d.flat
                      ? "var(--muted)"
                      : d.up
                        ? "var(--cat-saude)"
                        : "var(--cat-mercado)",
                  }}
                >
                  {!d.flat && (
                    <Icon name={d.up ? "arrow-up" : "arrow-down"} className="size-4" />
                  )}
                  <span className="tabular">{d.text}</span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
