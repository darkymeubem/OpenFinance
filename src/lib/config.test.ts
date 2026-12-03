import { describe, expect, it } from "vitest";
import { loadConfig } from "./config";

const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;

describe("loadConfig", () => {
  it("usa fixtures e sem meta por padrão", () => {
    expect(loadConfig(env({}))).toEqual({
      DATA_SOURCE: "fixtures",
      monthlyBudgetCents: null,
    });
  });

  it("converte a meta de reais para centavos, com ponto ou vírgula", () => {
    expect(loadConfig(env({ MONTHLY_BUDGET: "900" })).monthlyBudgetCents).toBe(90000);
    expect(loadConfig(env({ MONTHLY_BUDGET: "900.50" })).monthlyBudgetCents).toBe(90050);
    expect(loadConfig(env({ MONTHLY_BUDGET: " 900,50 " })).monthlyBudgetCents).toBe(
      90050,
    );
  });

  it("trata meta vazia como ausente e rejeita valores inválidos", () => {
    expect(loadConfig(env({ MONTHLY_BUDGET: "" })).monthlyBudgetCents).toBeNull();
    expect(() => loadConfig(env({ MONTHLY_BUDGET: "abc" }))).toThrow(
      /Configuração inválida/,
    );
    expect(() => loadConfig(env({ MONTHLY_BUDGET: "0.001" }))).toThrow(
      /Configuração inválida/,
    );
    expect(() => loadConfig(env({ MONTHLY_BUDGET: "0" }))).toThrow(
      /Configuração inválida/,
    );
    expect(() => loadConfig(env({ MONTHLY_BUDGET: "-5" }))).toThrow(
      /Configuração inválida/,
    );
    expect(() => loadConfig(env({ DATA_SOURCE: "outro" }))).toThrow(
      /Configuração inválida/,
    );
  });
});
