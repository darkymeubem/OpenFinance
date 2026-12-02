const TICKS = 61;
const SPREAD_DEG = 62;
const CX = 150;
const CY = 215;
const RADIUS = 160;
const TICK_LENGTH = 11;
const NEEDLE_EXTRA = 26;

const point = (angleDeg: number, radius: number) => {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CX + radius * Math.sin(rad), y: CY - radius * Math.cos(rad) };
};

/**
 * Mostrador decorativo de marcações em arco. A agulha fica no centro quando o
 * mês iguala o anterior, à esquerda quando gasta menos e à direita quando gasta mais.
 * É só ilustração: a informação real está no texto ao lado.
 */
export function TickGauge({ ratio }: { ratio: number | null }) {
  const needle =
    ratio === null ? null : Math.max(-1, Math.min(1, ratio - 1)) * SPREAD_DEG;

  return (
    <svg viewBox="0 52 300 80" aria-hidden="true" className="h-auto w-full text-ink">
      {Array.from({ length: TICKS }, (_, i) => {
        const angle = -SPREAD_DEG + (2 * SPREAD_DEG * i) / (TICKS - 1);
        const from = point(angle, RADIUS - TICK_LENGTH);
        const to = point(angle, RADIUS);
        const centerFade = 1 - Math.abs(angle) / (SPREAD_DEG * 1.6);
        const nearNeedle =
          needle === null ? 0 : Math.max(0, 1 - Math.abs(angle - needle) / 40);
        return (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity={Math.max(0.1, centerFade * 0.28 + nearNeedle * 0.6)}
          />
        );
      })}
      {needle !== null &&
        (() => {
          const from = point(needle, RADIUS - TICK_LENGTH - NEEDLE_EXTRA);
          const to = point(needle, RADIUS + 6);
          return (
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          );
        })()}
    </svg>
  );
}
