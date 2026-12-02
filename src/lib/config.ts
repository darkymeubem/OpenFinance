import { z } from "zod";

/** Aceita "900", "900.50" e "900,50"; vazio vira ausente. */
const budgetInput = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim().replace(",", ".");
  return trimmed === "" ? undefined : trimmed;
}, z.coerce.number().positive().max(1_000_000_000).optional());

const schema = z.object({
  DATA_SOURCE: z.enum(["fixtures", "sheets"]).default("fixtures"),
  /** Meta de gasto mensal, em reais. Opcional: sem ela, a interface esconde a meta. */
  MONTHLY_BUDGET: budgetInput,
});

export interface AppConfig {
  DATA_SOURCE: "fixtures" | "sheets";
  /** Meta mensal em centavos, ou null quando não configurada. */
  monthlyBudgetCents: number | null;
}

/** Valida as variáveis de ambiente e falha cedo, com mensagem clara. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Configuração inválida (${problems}). Veja .env.example.`);
  }
  const { DATA_SOURCE, MONTHLY_BUDGET } = parsed.data;
  return {
    DATA_SOURCE,
    monthlyBudgetCents:
      MONTHLY_BUDGET === undefined ? null : Math.round(MONTHLY_BUDGET * 100),
  };
}
