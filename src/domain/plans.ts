import { z } from "zod";
import type { MonthKey } from "./expense";
import { budgetProgress, type BudgetProgress } from "./insights";

export const PLAN_STATUSES = ["planejado", "pago", "cancelado"] as const;
export type PlanStatus = (typeof PLAN_STATUSES)[number];

export const PLAN_CATEGORIES = [
  "Presentes",
  "Lazer",
  "Alimentação",
  "Transporte",
  "Mercado",
  "Saúde",
  "Outros",
] as const;

export const MAX_PLAN_CENTS = 100_000_000; // R$ 1.000.000,00
export const MAX_NAME_LENGTH = 60;

/** Um gasto futuro que ainda não apareceu na planilha. */
export const planSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(MAX_NAME_LENGTH),
  amountCents: z.number().int().min(1).max(MAX_PLAN_CENTS),
  /** Dia previsto, yyyy-MM-dd. */
  date: z.string().refine(isDayKey, "data inválida"),
  category: z.string().min(1).max(40),
  status: z.enum(PLAN_STATUSES),
});

export type Plan = z.infer<typeof planSchema>;
export type NewPlan = Omit<Plan, "id" | "status">;

export function isDayKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Mês (yyyy-MM) de um plano. */
export const planMonth = (plan: Pick<Plan, "date">): MonthKey => plan.date.slice(0, 7);

/**
 * Valor digitado em reais para centavos. Aceita "400", "400,50", "400.50" e "1.200,50";
 * devolve null para vazio, negativo, zero ou lixo.
 */
export function parseAmountCents(input: string): number | null {
  const text = input.trim().replace(/^R\$\s*/i, "");
  if (!/^\d[\d.]*(,\d{1,2})?$|^\d+\.\d{1,2}$/.test(text)) return null;
  const normalized = text.includes(",")
    ? text.replaceAll(".", "").replace(",", ".")
    : text;
  const cents = Math.round(Number(normalized) * 100);
  return cents >= 1 && cents <= MAX_PLAN_CENTS ? cents : null;
}

export type ParsedPlan = { ok: true; plan: NewPlan } | { ok: false; error: string };

export function parseNewPlan(input: {
  nome: string;
  valor: string;
  data: string;
  categoria: string;
}): ParsedPlan {
  const name = input.nome.trim().replace(/\s+/g, " ");
  if (name === "") return { ok: false, error: "Dê um nome ao gasto." };
  if (name.length > MAX_NAME_LENGTH) {
    return { ok: false, error: `O nome pode ter até ${MAX_NAME_LENGTH} caracteres.` };
  }
  const amountCents = parseAmountCents(input.valor);
  if (amountCents === null) {
    return { ok: false, error: "Informe um valor válido, como 400 ou 120,50." };
  }
  if (!isDayKey(input.data)) return { ok: false, error: "Escolha uma data válida." };
  const category = (PLAN_CATEGORIES as readonly string[]).includes(input.categoria)
    ? input.categoria
    : "Outros";
  return { ok: true, plan: { name, amountCents, date: input.data, category } };
}

export const plansOfMonth = (plans: readonly Plan[], month: MonthKey): Plan[] =>
  plans
    .filter((p) => planMonth(p) === month)
    .sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));

/** Soma só o que ainda está planejado: pago já está na planilha, cancelado não conta. */
export const plannedCents = (plans: readonly Plan[]): number =>
  plans.filter((p) => p.status === "planejado").reduce((s, p) => s + p.amountCents, 0);

export interface PlanImpact {
  spentCents: number;
  plannedCents: number;
  /** Gasto real + planejado. */
  committedCents: number;
  /** Null quando não há meta configurada. */
  budget: (BudgetProgress & { budgetCents: number }) | null;
  /** Quanto os planos passam da meta (0 se couberem). */
  overflowCents: number;
  /** O plano mais barato que, sozinho, devolve o mês para dentro da meta. */
  suggestedCut: Plan | null;
}

export function planImpact(args: {
  spentCents: number;
  budgetCents: number | null;
  monthPlans: readonly Plan[];
}): PlanImpact {
  const { spentCents, budgetCents, monthPlans } = args;
  const planned = plannedCents(monthPlans);
  const committedCents = spentCents + planned;
  if (budgetCents === null) {
    return {
      spentCents,
      plannedCents: planned,
      committedCents,
      budget: null,
      overflowCents: 0,
      suggestedCut: null,
    };
  }
  const progress = budgetProgress(committedCents, budgetCents);
  const overflowCents = Math.max(0, committedCents - budgetCents);
  const suggestedCut =
    overflowCents === 0
      ? null
      : (monthPlans
          .filter((p) => p.status === "planejado" && p.amountCents >= overflowCents)
          .sort((a, b) => a.amountCents - b.amountCents)[0] ?? null);
  return {
    spentCents,
    plannedCents: planned,
    committedCents,
    budget: { ...progress, budgetCents },
    overflowCents,
    suggestedCut,
  };
}
