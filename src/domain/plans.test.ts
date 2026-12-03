import { describe, expect, it } from "vitest";
import {
  isDayKey,
  parseAmountCents,
  parseNewPlan,
  planImpact,
  plannedCents,
  plansOfMonth,
  type Plan,
} from "./plans";

const plan = (over: Partial<Plan> = {}): Plan => ({
  id: "p1",
  name: "Aliança",
  amountCents: 40000,
  date: "2026-12-20",
  category: "Presentes",
  status: "planejado",
  ...over,
});

describe("parseAmountCents", () => {
  it("aceita formatos brasileiros e com ponto decimal", () => {
    expect(parseAmountCents("400")).toBe(40000);
    expect(parseAmountCents("120,50")).toBe(12050);
    expect(parseAmountCents("1.200,50")).toBe(120050);
    expect(parseAmountCents("19.9")).toBe(1990);
    expect(parseAmountCents("R$ 80")).toBe(8000);
  });

  it("rejeita vazio, zero, negativo, lixo e valores absurdos", () => {
    for (const bad of ["", "0", "0,00", "-5", "abc", "1,234", "1e5", "999999999"]) {
      expect(parseAmountCents(bad), bad).toBeNull();
    }
  });
});

describe("isDayKey", () => {
  it("valida datas reais", () => {
    expect(isDayKey("2026-12-20")).toBe(true);
    expect(isDayKey("2026-02-30")).toBe(false);
    expect(isDayKey("2026-13-01")).toBe(false);
    expect(isDayKey("20/12/2026")).toBe(false);
  });
});

describe("parseNewPlan", () => {
  const ok = {
    nome: "  Jantar   a dois ",
    valor: "150",
    data: "2026-12-14",
    categoria: "Lazer",
  };

  it("normaliza o nome e converte o valor", () => {
    const result = parseNewPlan(ok);
    expect(result).toEqual({
      ok: true,
      plan: {
        name: "Jantar a dois",
        amountCents: 15000,
        date: "2026-12-14",
        category: "Lazer",
      },
    });
  });

  it("categoria desconhecida vira Outros", () => {
    const result = parseNewPlan({ ...ok, categoria: "<b>x</b>" });
    expect(result.ok && result.plan.category).toBe("Outros");
  });

  it("explica cada erro", () => {
    expect(parseNewPlan({ ...ok, nome: " " })).toMatchObject({ ok: false });
    expect(parseNewPlan({ ...ok, nome: "a".repeat(61) })).toMatchObject({ ok: false });
    expect(parseNewPlan({ ...ok, valor: "x" })).toMatchObject({ ok: false });
    expect(parseNewPlan({ ...ok, data: "2026-02-31" })).toMatchObject({ ok: false });
  });
});

describe("plansOfMonth / plannedCents", () => {
  it("filtra pelo mês e ordena por data", () => {
    const list = [
      plan({ id: "a", date: "2026-12-20" }),
      plan({ id: "b", date: "2026-12-05" }),
      plan({ id: "c", date: "2027-01-02" }),
    ];
    expect(plansOfMonth(list, "2026-12").map((p) => p.id)).toEqual(["b", "a"]);
  });

  it("só soma o que está planejado", () => {
    const list = [
      plan({ amountCents: 100 }),
      plan({ amountCents: 200, status: "pago" }),
      plan({ amountCents: 400, status: "cancelado" }),
    ];
    expect(plannedCents(list)).toBe(100);
  });
});

describe("planImpact", () => {
  it("sem meta, só soma", () => {
    const impact = planImpact({
      spentCents: 10000,
      budgetCents: null,
      monthPlans: [plan()],
    });
    expect(impact).toMatchObject({
      committedCents: 50000,
      budget: null,
      overflowCents: 0,
    });
  });

  it("dentro da meta não sugere corte", () => {
    const impact = planImpact({
      spentCents: 20000,
      budgetCents: 90000,
      monthPlans: [plan()],
    });
    expect(impact.budget?.remainingCents).toBe(30000);
    expect(impact.overflowCents).toBe(0);
    expect(impact.suggestedCut).toBeNull();
  });

  it("estourando, sugere o plano mais barato que resolve", () => {
    const monthPlans = [
      plan({ id: "alianca", amountCents: 40000 }),
      plan({ id: "date", name: "Date", amountCents: 15000 }),
      plan({ id: "jantar", name: "Jantar", amountCents: 25000 }),
    ];
    // gasto 40000 + planejado 80000 = 120000; meta 90000 -> estoura 30000
    const impact = planImpact({ spentCents: 40000, budgetCents: 90000, monthPlans });
    expect(impact.overflowCents).toBe(30000);
    expect(impact.suggestedCut?.id).toBe("alianca");
  });

  it("sem plano que resolva sozinho, não sugere", () => {
    const impact = planImpact({
      spentCents: 95000,
      budgetCents: 90000,
      monthPlans: [plan({ amountCents: 1000 })],
    });
    expect(impact.suggestedCut).toBeNull();
    expect(impact.overflowCents).toBe(6000);
  });
});
