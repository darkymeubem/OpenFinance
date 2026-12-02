import { dayKeyOf, monthKeyOf } from "./months";
import type { Expense, MonthKey } from "./expense";
import { isMonthKey } from "./expense";

/* ------------------------------------------------------------------ */
/* Parâmetros de URL                                                   */
/* ------------------------------------------------------------------ */

export type RangeMonths = 6 | 12;
export type CategoryView = "barras" | "bolhas";

/** Janela da evolução mensal (`?meses=`): "12" → 12; qualquer outra coisa → 6. */
export const parseRange = (value: string | string[] | undefined): RangeMonths =>
  (Array.isArray(value) ? value[0] : value) === "12" ? 12 : 6;

/** Vista de categorias (`?vista=`): "bolhas" → bolhas; qualquer outra coisa → barras. */
export const parseCategoryView = (value: string | string[] | undefined): CategoryView =>
  (Array.isArray(value) ? value[0] : value) === "bolhas" ? "bolhas" : "barras";

/* ------------------------------------------------------------------ */
/* Janela de meses                                                     */
/* ------------------------------------------------------------------ */

const toKey = (year: number, month: number): MonthKey =>
  `${year}-${String(month).padStart(2, "0")}`;

function shift(month: MonthKey, delta: number): MonthKey {
  const index = Number(month.slice(0, 4)) * 12 + (Number(month.slice(5, 7)) - 1) + delta;
  return toKey(Math.floor(index / 12), (index % 12) + 1);
}

/**
 * Os `size` meses consecutivos exibidos na evolução, em ordem crescente.
 * Termina em `current`, deslocando a janela só para incluir `selected`.
 */
export function monthWindow(
  selected: MonthKey,
  current: MonthKey,
  size: number,
): MonthKey[] {
  let end = current;
  let start = shift(end, -(size - 1));
  if (selected < start) {
    start = selected;
    end = shift(start, size - 1);
  } else if (selected > end) {
    end = selected;
    start = shift(end, -(size - 1));
  }
  const months: MonthKey[] = [];
  for (let m = start; m <= end; m = shift(m, 1)) months.push(m);
  return months;
}

/* ------------------------------------------------------------------ */
/* Acumulado por dia                                                   */
/* ------------------------------------------------------------------ */

export function daysInMonth(month: MonthKey): number {
  if (!isMonthKey(month)) throw new Error(`Mês inválido: ${month}`);
  return new Date(
    Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0),
  ).getUTCDate();
}

/**
 * Quantos dias do mês já "valeram" em `now` (fuso de São Paulo): o dia de hoje se
 * `month` é o mês corrente, o mês inteiro se já passou, 0 se ainda não começou.
 */
export function elapsedDays(month: MonthKey, now: Date): number {
  const nowMonth = monthKeyOf(now);
  if (month < nowMonth) return daysInMonth(month);
  if (month > nowMonth) return 0;
  return Math.min(Number(dayKeyOf(now.toISOString()).slice(8, 10)), daysInMonth(month));
}

/**
 * Gasto acumulado (centavos) por dia do mês: o índice 0 é o dia 1. Dias sem compra
 * repetem o acumulado anterior. Com `upToDay`, o array termina nesse dia (limitado
 * ao tamanho do mês; 0 ou negativo → vazio).
 */
export function cumulativeByDay(
  expenses: readonly Expense[],
  month: MonthKey,
  upToDay?: number,
): number[] {
  const days = daysInMonth(month);
  const length = Math.max(0, Math.min(upToDay ?? days, days));
  const perDay = new Array<number>(days).fill(0);
  for (const e of expenses) {
    if (e.month !== month) continue;
    const day = Math.min(Math.max(Number(dayKeyOf(e.date).slice(8, 10)), 1), days);
    perDay[day - 1]! += e.amountCents;
  }
  const result: number[] = [];
  let running = 0;
  for (let i = 0; i < length; i++) {
    running += perDay[i]!;
    result.push(running);
  }
  return result;
}

/* ------------------------------------------------------------------ */
/* Comparação entre meses                                              */
/* ------------------------------------------------------------------ */

export interface CategoryComparison {
  category: string;
  currentCents: number;
  previousCents: number;
  /** current − previous: positivo = gastou mais. */
  deltaCents: number;
}

/** Por categoria, o total dos dois meses; ordenado pelo maior valor entre os dois. */
export function categoryComparison(
  current: readonly Expense[],
  previous: readonly Expense[],
): CategoryComparison[] {
  const rows = new Map<string, { currentCents: number; previousCents: number }>();
  const row = (category: string) => {
    const found = rows.get(category) ?? { currentCents: 0, previousCents: 0 };
    rows.set(category, found);
    return found;
  };
  for (const e of current) row(e.category).currentCents += e.amountCents;
  for (const e of previous) row(e.category).previousCents += e.amountCents;
  return [...rows.entries()]
    .map(([category, r]) => ({
      category,
      ...r,
      deltaCents: r.currentCents - r.previousCents,
    }))
    .sort(
      (a, b) =>
        Math.max(b.currentCents, b.previousCents) -
          Math.max(a.currentCents, a.previousCents) ||
        a.category.localeCompare(b.category),
    );
}

/* ------------------------------------------------------------------ */
/* Bolhas (empacotamento de círculos)                                  */
/* ------------------------------------------------------------------ */

export interface BubbleInput {
  key: string;
  value: number;
}

export interface Bubble {
  key: string;
  value: number;
  x: number;
  y: number;
  r: number;
}

export interface BubbleLayout {
  width: number;
  height: number;
  bubbles: Bubble[];
}

export interface BubbleOptions {
  /** Largura do viewBox. */
  width?: number;
  /** Altura máxima do viewBox. */
  maxHeight?: number;
  /** Raio máximo, em unidades do viewBox. */
  maxRadius?: number;
  /** Folga entre bolhas, em fração do maior raio. */
  gap?: number;
  /** Piso do raio relativo ao maior (0 = área estritamente proporcional). */
  minRadiusRatio?: number;
  /** Margem interna do viewBox (para a borda). */
  padding?: number;
}

const EPS = 1e-9;

/**
 * Empacota círculos com área proporcional ao valor, sem sobreposição e de forma
 * determinística (mesma entrada, mesma saída). Do maior para o menor valor (empate
 * pela chave), cada círculo vai à posição tangente a dois já colocados mais próxima
 * do centro. Valores ≤ 0 são ignorados. O resultado cabe em `width × height`.
 */
export function layoutBubbles(
  items: readonly BubbleInput[],
  options: BubbleOptions = {},
): BubbleLayout {
  const {
    width = 320,
    maxHeight = 320,
    maxRadius = 120,
    gap = 0.06,
    minRadiusRatio = 0.15,
    padding = 2,
  } = options;

  const sorted = items
    .filter((i) => i.value > 0)
    .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key));
  if (sorted.length === 0) return { width, height: 0, bubbles: [] };

  const max = sorted[0]!.value;
  const placed: Bubble[] = [];
  for (const item of sorted) {
    const r = Math.max(Math.sqrt(item.value / max), minRadiusRatio);
    placed.push({ key: item.key, value: item.value, r, ...place(placed, r, gap) });
  }

  const minX = Math.min(...placed.map((b) => b.x - b.r));
  const maxX = Math.max(...placed.map((b) => b.x + b.r));
  const minY = Math.min(...placed.map((b) => b.y - b.r));
  const maxY = Math.max(...placed.map((b) => b.y + b.r));
  const boxW = maxX - minX;
  const boxH = maxY - minY;
  const scale = Math.min(
    (width - 2 * padding) / boxW,
    (maxHeight - 2 * padding) / boxH,
    maxRadius,
  );
  const cx = (minX + maxX) / 2;
  return {
    width,
    height: boxH * scale + 2 * padding,
    bubbles: placed.map((b) => ({
      key: b.key,
      value: b.value,
      r: b.r * scale,
      x: (b.x - cx) * scale + width / 2,
      y: (b.y - minY) * scale + padding,
    })),
  };
}

function place(
  placed: readonly Bubble[],
  r: number,
  gap: number,
): { x: number; y: number } {
  if (placed.length === 0) return { x: 0, y: 0 };
  const first = placed[0]!;
  if (placed.length === 1) return { x: first.r + r + gap, y: 0 };

  const fits = (x: number, y: number) =>
    placed.every((c) => Math.hypot(c.x - x, c.y - y) >= c.r + r + gap - EPS);

  let best: { x: number; y: number; cost: number } | undefined;
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i]!;
      const b = placed[j]!;
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const da = a.r + r + gap;
      const db = b.r + r + gap;
      if (d < EPS || d > da + db || d < Math.abs(da - db)) continue;
      const along = (da * da - db * db + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, da * da - along * along));
      const ux = (b.x - a.x) / d;
      const uy = (b.y - a.y) / d;
      for (const sign of [1, -1]) {
        const x = a.x + along * ux - sign * h * uy;
        const y = a.y + along * uy + sign * h * ux;
        if (!fits(x, y)) continue;
        const cost = Math.hypot(x, y);
        if (
          !best ||
          cost < best.cost - EPS ||
          (Math.abs(cost - best.cost) <= EPS &&
            (x > best.x || (x === best.x && y > best.y)))
        ) {
          best = { x, y, cost };
        }
      }
    }
  }
  if (best) return { x: best.x, y: best.y };
  const right = Math.max(...placed.map((c) => c.x + c.r));
  return { x: right + r + gap, y: 0 };
}
