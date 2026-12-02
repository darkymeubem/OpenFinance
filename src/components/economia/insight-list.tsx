import type { Insight, InsightTone } from "@/domain/insights";
import { Icon, type IconName } from "@/components/icons";

const TONE: Record<InsightTone, { icon: IconName; label: string; color: string }> = {
  alerta: { icon: "arrow-up", label: "Atenção", color: "var(--cat-saude)" },
  positivo: { icon: "arrow-down", label: "Boa notícia", color: "var(--cat-mercado)" },
  neutro: { icon: "coin", label: "Dica", color: "var(--muted)" },
};

export function InsightList({ insights }: { insights: readonly Insight[] }) {
  return (
    <section aria-labelledby="insights-heading" className="flex flex-col gap-3">
      <h2 id="insights-heading" className="px-1 text-base font-semibold">
        Alternativas para economizar
      </h2>
      {insights.length === 0 ? (
        <p className="card p-6 text-sm text-muted">
          Sem compras suficientes neste mês para sugerir alternativas.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {insights.map((insight) => {
            const { icon, label, color } = TONE[insight.tone];
            return (
              <li
                key={insight.id}
                className="card flex gap-4 p-5"
                data-tone={insight.tone}
              >
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full"
                  style={{
                    color,
                    background: `color-mix(in srgb, ${color} 16%, transparent)`,
                  }}
                >
                  <Icon name={icon} className="size-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted">{label}</p>
                  <p className="mt-0.5 text-[15px] leading-snug font-medium">
                    {insight.title}
                  </p>
                  <p className="mt-1 text-sm leading-snug text-muted">{insight.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
