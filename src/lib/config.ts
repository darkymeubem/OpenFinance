import { z } from "zod";

const schema = z.object({
  DATA_SOURCE: z.enum(["fixtures", "sheets"]).default("fixtures"),
});

export type AppConfig = z.infer<typeof schema>;

/** Valida as variáveis de ambiente e falha cedo, com mensagem clara. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Configuração inválida (${problems}). Veja .env.example.`);
  }
  return parsed.data;
}
