import { expensesOfMonth, percentChange, sumCents } from "./aggregations";
import type { Expense, MonthKey } from "./expense";
import { dayOfMonth, daysInMonth, monthKeyOf } from "./months";
import { formatBRL, formatMonthLong } from "@/lib/format";

/** Regra de "compras pequenas frequentes": ao menos 6 compras na categoria no mês... */
export const SMALL_PURCHASE_MIN_COUNT = 6;
/** ...e ticket médio de até R$ 40,00. */
export const SMALL_PURCHASE_MAX_AVERAGE_CENTS = 4000;
/** Fração da economia simulada: cortar um terço dessas compras. */
export const SMALL_PURCHASE_CUT = 1 / 3;
/** Proporção da meta a partir da qual o status vira "atenção". */
export const ATTENTION_RATIO = 0.8;
export const MAX_INSIGHTS = 6;

export type BudgetStatus = "ok" | "atencao" | "estourou";

export interface BudgetProgress {
  /** spent ÷ meta; pode passar de 1. */
  ratio: number;
  /** Quanto falta para a meta; negativo quando estourou. */
  remainingCents: number;
  status: BudgetStatus;
}

export function budgetProgress(spentCents: number, budgetCents: number): BudgetProgress {
  const ratio =
    budgetCents > 0 ? spentCents / budgetCents : spentCents > 0 ? Infinity : 0;
  const status: BudgetStatus =
    ratio > 1 ? "estourou" : ratio >= ATTENTION_RATIO ? "atencao" : "ok";
  return { ratio, remainingCents: budgetCents - spentCents, status };
}

type Phase = "past" | "current" | "future";
const phaseOf = (month: MonthKey, now: Date): Phase => {
  const current = monthKeyOf(now);
  return month < current ? "past" : month === current ? "current" : "future";
};

/** Dias decorridos mínimos para a projeção linear ser considerada confiável. */
export const MIN_PROJECTION_DAYS = 5;

export interface MonthProjection {
  projectedCents: number;
  dailyAverageCents: number;
  daysElapsed: number;
  daysInMonth: number;
  /** true quando o mês já acabou: a projeção é o total real. */
  finalized: boolean;
  /**
   * false nos primeiros dias do mês atual (menos de MIN_PROJECTION_DAYS) e em mês futuro:
   * extrapolar 1 ou 2 dias de gastos para o mês inteiro dá números enganosos.
   */
  reliable: boolean;
}

/**
 * Mês passado: total real. Mês atual: projeção linear (total ÷ dias decorridos × dias do mês),
 * nunca abaixo do total real, marcada como não confiável nos primeiros dias. Mês futuro: tudo zero.
 */
export function projectMonthEnd(
  expenses: readonly Expense[],
  month: MonthKey,
  now: Date,
): MonthProjection {
  const monthDays = daysInMonth(month);
  const total = sumCents(expensesOfMonth(expenses, month));
  const phase = phaseOf(month, now);
  if (phase === "future") {
    return {
      projectedCents: 0,
      dailyAverageCents: 0,
      daysElapsed: 0,
      daysInMonth: monthDays,
      finalized: false,
      reliable: false,
    };
  }
  if (phase === "past") {
    return {
      projectedCents: total,
      dailyAverageCents: Math.round(total / monthDays),
      daysElapsed: monthDays,
      daysInMonth: monthDays,
      finalized: true,
      reliable: true,
    };
  }
  const daysElapsed = Math.min(Math.max(dayOfMonth(now), 1), monthDays);
  return {
    projectedCents: Math.max(total, Math.round((total / daysElapsed) * monthDays)),
    dailyAverageCents: Math.round(total / daysElapsed),
    daysElapsed,
    daysInMonth: monthDays,
    finalized: false,
    reliable: daysElapsed >= MIN_PROJECTION_DAYS,
  };
}

/**
 * Quanto ainda pode gastar por dia até o fim do mês, contando hoje como dia disponível.
 * 0 se estourou a meta ou se o mês não é o atual.
 */
export function dailyAllowance(
  budgetCents: number,
  spentCents: number,
  month: MonthKey,
  now: Date,
): number {
  if (phaseOf(month, now) !== "current") return 0;
  const remaining = budgetCents - spentCents;
  if (remaining <= 0) return 0;
  const daysLeft = daysInMonth(month) - dayOfMonth(now) + 1;
  return daysLeft <= 0 ? 0 : Math.floor(remaining / daysLeft);
}

export interface CategoryChange {
  category: string;
  currentCents: number;
  previousCents: number;
  deltaCents: number;
  /** null quando o mês anterior não tem gasto na categoria. */
  deltaPercent: number | null;
}

function totalsMap(expenses: readonly Expense[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const e of expenses)
    map.set(e.category, (map.get(e.category) ?? 0) + e.amountCents);
  return map;
}

/** Variação por categoria entre dois meses, do maior aumento absoluto ao maior corte. */
export function categoryChanges(
  current: readonly Expense[],
  previous: readonly Expense[],
): CategoryChange[] {
  const cur = totalsMap(current);
  const prev = totalsMap(previous);
  const categories = new Set([...cur.keys(), ...prev.keys()]);
  return [...categories]
    .map((category) => {
      const currentCents = cur.get(category) ?? 0;
      const previousCents = prev.get(category) ?? 0;
      return {
        category,
        currentCents,
        previousCents,
        deltaCents: currentCents - previousCents,
        deltaPercent: percentChange(currentCents, previousCents),
      };
    })
    .sort((a, b) => b.deltaCents - a.deltaCents || a.category.localeCompare(b.category));
}

export interface SmallPurchaseGroup {
  category: string;
  count: number;
  totalCents: number;
  averageCents: number;
  savingIfCutThirdCents: number;
}

/**
 * Categorias com muitas compras pequenas (`expenses` deve ser de um único mês):
 * ≥ 6 compras e ticket médio ≤ R$ 40. Ordenadas pela maior economia possível.
 */
export function frequentSmallPurchases(
  expenses: readonly Expense[],
): SmallPurchaseGroup[] {
  const groups = new Map<string, { count: number; totalCents: number }>();
  for (const e of expenses) {
    const g = groups.get(e.category) ?? { count: 0, totalCents: 0 };
    g.count += 1;
    g.totalCents += e.amountCents;
    groups.set(e.category, g);
  }
  return [...groups.entries()]
    .map(([category, g]) => ({
      category,
      count: g.count,
      totalCents: g.totalCents,
      averageCents: Math.round(g.totalCents / g.count),
      savingIfCutThirdCents: Math.round(g.totalCents * SMALL_PURCHASE_CUT),
    }))
    .filter(
      (g) =>
        g.count >= SMALL_PURCHASE_MIN_COUNT &&
        g.averageCents <= SMALL_PURCHASE_MAX_AVERAGE_CENTS,
    )
    .sort((a, b) => b.savingIfCutThirdCents - a.savingIfCutThirdCents);
}

export interface MerchantTotal {
  merchant: string;
  /** Categoria mais frequente do estabelecimento (para o ícone). */
  category: string;
  totalCents: number;
  count: number;
  /** Fração do total das compras recebidas, entre 0 e 1. */
  share: number;
}

export function topMerchants(
  expenses: readonly Expense[],
  limit: number,
): MerchantTotal[] {
  const grand = sumCents(expenses);
  const groups = new Map<
    string,
    { totalCents: number; count: number; cats: Map<string, number> }
  >();
  for (const e of expenses) {
    const g = groups.get(e.merchant) ?? { totalCents: 0, count: 0, cats: new Map() };
    g.totalCents += e.amountCents;
    g.count += 1;
    g.cats.set(e.category, (g.cats.get(e.category) ?? 0) + 1);
    groups.set(e.merchant, g);
  }
  return [...groups.entries()]
    .map(([merchant, g]) => ({
      merchant,
      category: [...g.cats.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "",
      totalCents: g.totalCents,
      count: g.count,
      share: grand === 0 ? 0 : g.totalCents / grand,
    }))
    .sort((a, b) => b.totalCents - a.totalCents || a.merchant.localeCompare(b.merchant))
    .slice(0, Math.max(0, limit));
}

export type InsightTone = "positivo" | "neutro" | "alerta";

export interface Insight {
  id: string;
  tone: InsightTone;
  title: string;
  detail: string;
}

export interface InsightInput {
  /** Todas as compras (o mês e o anterior são filtrados aqui). */
  expenses: readonly Expense[];
  month: MonthKey;
  previousMonth: MonthKey;
  budgetCents: number | null;
  now: Date;
}

/** "outubro" a partir de "outubro de 2026". */
const monthName = (month: MonthKey): string => formatMonthLong(month).split(" de ")[0]!;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const TONE_ORDER: Record<InsightTone, number> = { alerta: 0, neutro: 1, positivo: 2 };

/** Insights por regras fixas (sem IA), alertas primeiro, no máximo MAX_INSIGHTS. */
export function buildInsights(input: InsightInput): Insight[] {
  const { expenses, month, previousMonth, budgetCents, now } = input;
  const monthExpenses = expensesOfMonth(expenses, month);
  const previousExpenses = expensesOfMonth(expenses, previousMonth);
  const spent = sumCents(monthExpenses);
  const phase = phaseOf(month, now);
  const list: Insight[] = [];

  if (budgetCents !== null && phase !== "future" && monthExpenses.length > 0) {
    const projection = projectMonthEnd(expenses, month, now);
    const gap = projection.projectedCents - budgetCents;
    if (phase === "past") {
      list.push(
        gap > 0
          ? {
              id: "meta-fechamento",
              tone: "alerta",
              title: `Você fechou o mês ${formatBRL(gap)} acima da meta`,
              detail: `Gastou ${formatBRL(spent)} para uma meta de ${formatBRL(budgetCents)}.`,
            }
          : {
              id: "meta-fechamento",
              tone: "positivo",
              title:
                gap === 0
                  ? "Você fechou o mês exatamente na meta"
                  : `Você fechou o mês ${formatBRL(-gap)} abaixo da meta`,
              detail: `Gastou ${formatBRL(spent)} para uma meta de ${formatBRL(budgetCents)}.`,
            },
      );
    } else if (spent > budgetCents) {
      list.push({
        id: "meta-estourada",
        tone: "alerta",
        title: `Você já passou ${formatBRL(spent - budgetCents)} da meta`,
        detail: `Gastou ${formatBRL(spent)} de ${formatBRL(budgetCents)} e ainda restam dias no mês.`,
      });
    } else {
      if (projection.reliable) {
        list.push(
          gap > 0
            ? {
                id: "meta-projecao",
                tone: "alerta",
                title: `No ritmo atual você fecha o mês em ${formatBRL(projection.projectedCents)}, ${formatBRL(gap)} acima da meta`,
                detail: `Média de ${formatBRL(projection.dailyAverageCents)} por dia até agora.`,
              }
            : {
                id: "meta-projecao",
                tone: "positivo",
                title:
                  gap === 0
                    ? `No ritmo atual você fecha o mês exatamente na meta`
                    : `No ritmo atual você fecha o mês em ${formatBRL(projection.projectedCents)}, ${formatBRL(-gap)} abaixo da meta`,
                detail: `Média de ${formatBRL(projection.dailyAverageCents)} por dia até agora.`,
              },
        );
      }
      const allowance = dailyAllowance(budgetCents, spent, month, now);
      const daysLeft = projection.daysInMonth - projection.daysElapsed + 1;
      list.push({
        id: "meta-por-dia",
        tone: "neutro",
        title: `Você ainda pode gastar ${formatBRL(allowance)} por dia`,
        detail: `Faltam ${formatBRL(budgetCents - spent)} da meta e ${plural(daysLeft, "dia", "dias")} no mês.`,
      });
    }
  }

  if (previousExpenses.length > 0 && monthExpenses.length > 0) {
    const changes = categoryChanges(monthExpenses, previousExpenses);
    const rise = changes.find((c) => c.deltaCents > 0 && (c.deltaPercent ?? 100) >= 10);
    if (rise) {
      const pct = rise.deltaPercent === null ? "" : ` ${Math.round(rise.deltaPercent)}%`;
      list.push({
        id: `categoria-subiu-${rise.category}`,
        tone: "alerta",
        title: `${rise.category} subiu${pct} (+${formatBRL(rise.deltaCents)}) vs ${monthName(previousMonth)}`,
        detail: `${formatBRL(rise.currentCents)} neste mês contra ${formatBRL(rise.previousCents)}.`,
      });
    }
    const drop = [...changes]
      .reverse()
      .find((c) => c.deltaCents < 0 && (c.deltaPercent ?? 0) <= -10);
    if (drop) {
      list.push({
        id: `categoria-caiu-${drop.category}`,
        tone: "positivo",
        title: `${drop.category} caiu ${Math.round(Math.abs(drop.deltaPercent ?? 0))}% (${formatBRL(drop.deltaCents)}) vs ${monthName(previousMonth)}`,
        detail: `${formatBRL(drop.currentCents)} neste mês contra ${formatBRL(drop.previousCents)}.`,
      });
    }
  }

  const small = frequentSmallPurchases(monthExpenses)[0];
  if (small) {
    list.push({
      id: `compras-pequenas-${small.category}`,
      tone: "neutro",
      title: `${small.count} compras pequenas em ${small.category} somam ${formatBRL(small.totalCents)}`,
      detail: `Cortar um terço economiza ~${formatBRL(small.savingIfCutThirdCents)}. Ticket médio de ${formatBRL(small.averageCents)}.`,
    });
  }

  const biggest = [...monthExpenses].sort((a, b) => b.amountCents - a.amountCents)[0];
  if (biggest) {
    list.push({
      id: "maior-gasto",
      tone: "neutro",
      title: `Maior gasto: ${biggest.merchant} (${formatBRL(biggest.amountCents)})`,
      detail: `Uma única compra em ${biggest.category} equivale a ${Math.round((biggest.amountCents / spent) * 100)}% do mês.`,
    });
  }

  return list
    .map((insight, index) => ({ insight, index }))
    .sort(
      (a, b) =>
        TONE_ORDER[a.insight.tone] - TONE_ORDER[b.insight.tone] || a.index - b.index,
    )
    .map(({ insight }) => insight)
    .slice(0, MAX_INSIGHTS);
}
