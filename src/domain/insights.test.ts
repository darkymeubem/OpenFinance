import { describe, expect, it } from "vitest";
import type { Expense } from "./expense";
import {
  budgetProgress,
  buildInsights,
  categoryChanges,
  dailyAllowance,
  frequentSmallPurchases,
  projectMonthEnd,
  topMerchants,
} from "./insights";

// 11 de nov/2026, 12:00 em São Paulo (15:00 UTC): dia 11 de 30.
const NOW = new Date("2026-11-11T15:00:00Z");

let seq = 0;
const exp = (
  month: string,
  cents: number,
  category = "Alimentação",
  merchant = "Padaria",
): Expense => ({
  id: `e${seq++}`,
  date: `${month}-10T15:00:00Z`,
  month,
  merchant,
  amountCents: cents,
  category,
  card: "Demo",
});

describe("budgetProgress", () => {
  it("classifica ok, atenção e estourou", () => {
    expect(budgetProgress(50_000, 100_000)).toEqual({
      ratio: 0.5,
      remainingCents: 50_000,
      status: "ok",
    });
    expect(budgetProgress(79_999, 100_000).status).toBe("ok");
    expect(budgetProgress(80_000, 100_000).status).toBe("atencao");
    expect(budgetProgress(100_000, 100_000).status).toBe("atencao");
    const over = budgetProgress(120_000, 100_000);
    expect(over.status).toBe("estourou");
    expect(over.remainingCents).toBe(-20_000);
    expect(over.ratio).toBeCloseTo(1.2);
  });
  it("tolera meta zero", () => {
    expect(budgetProgress(0, 0).status).toBe("ok");
    expect(budgetProgress(100, 0).status).toBe("estourou");
  });
});

describe("projectMonthEnd", () => {
  it("mês atual: projeção linear", () => {
    const r = projectMonthEnd([exp("2026-11", 11_000)], "2026-11", NOW);
    expect(r).toMatchObject({
      projectedCents: 30_000,
      dailyAverageCents: 1000,
      daysElapsed: 11,
      daysInMonth: 30,
      finalized: false,
    });
  });
  it("mês passado: total real", () => {
    const r = projectMonthEnd([exp("2026-10", 12_345)], "2026-10", NOW);
    expect(r).toMatchObject({
      projectedCents: 12_345,
      finalized: true,
      daysInMonth: 31,
      daysElapsed: 31,
    });
  });
  it("mês futuro ou sem dados: zero", () => {
    expect(projectMonthEnd([exp("2026-12", 500)], "2026-12", NOW).projectedCents).toBe(0);
    expect(projectMonthEnd([], "2026-11", NOW).projectedCents).toBe(0);
  });
  it("usa fevereiro bissexto", () => {
    expect(projectMonthEnd([], "2028-02", NOW).daysInMonth).toBe(29);
  });
  it("considera o fuso de São Paulo na virada do dia", () => {
    // 2026-11-12T01:00Z ainda é dia 11 em São Paulo
    const r = projectMonthEnd(
      [exp("2026-11", 100)],
      "2026-11",
      new Date("2026-11-12T01:00:00Z"),
    );
    expect(r.daysElapsed).toBe(11);
  });
});

describe("dailyAllowance", () => {
  it("divide o restante pelos dias que sobram, contando hoje", () => {
    // dias 11..30 = 20 dias; sobram 100000-20000
    expect(dailyAllowance(100_000, 20_000, "2026-11", NOW)).toBe(4000);
  });
  it("0 quando estourou, ou fora do mês atual", () => {
    expect(dailyAllowance(100_000, 100_000, "2026-11", NOW)).toBe(0);
    expect(dailyAllowance(100_000, 130_000, "2026-11", NOW)).toBe(0);
    expect(dailyAllowance(100_000, 0, "2026-10", NOW)).toBe(0);
    expect(dailyAllowance(100_000, 0, "2026-12", NOW)).toBe(0);
  });
});

describe("categoryChanges", () => {
  it("ordena pelo maior aumento e cobre categorias novas e sumidas", () => {
    const cur = [
      exp("2026-11", 15_000, "Mercado"),
      exp("2026-11", 3000, "Saúde"),
      exp("2026-11", 2000, "Outros"),
    ];
    const prev = [exp("2026-10", 10_000, "Mercado"), exp("2026-10", 6000, "Saúde")];
    const r = categoryChanges(cur, prev);
    expect(r.map((c) => c.category)).toEqual(["Mercado", "Outros", "Saúde"]);
    expect(r[0]).toEqual({
      category: "Mercado",
      currentCents: 15_000,
      previousCents: 10_000,
      deltaCents: 5000,
      deltaPercent: 50,
    });
    expect(r[1]!.deltaPercent).toBeNull();
    expect(r[2]!.deltaCents).toBe(-3000);
  });
  it("vazio com entradas vazias", () => {
    expect(categoryChanges([], [])).toEqual([]);
  });
});

describe("frequentSmallPurchases", () => {
  it("exige 6+ compras e ticket médio até R$ 40", () => {
    const many = Array.from({ length: 6 }, () => exp("2026-11", 3000));
    const few = Array.from({ length: 5 }, () => exp("2026-11", 1000, "Transporte"));
    const pricey = Array.from({ length: 6 }, () => exp("2026-11", 4001, "Mercado"));
    const r = frequentSmallPurchases([...many, ...few, ...pricey]);
    expect(r).toEqual([
      {
        category: "Alimentação",
        count: 6,
        totalCents: 18_000,
        averageCents: 3000,
        savingIfCutThirdCents: 6000,
      },
    ]);
  });
  it("aceita exatamente R$ 40 de média", () => {
    const six = Array.from({ length: 6 }, () => exp("2026-11", 4000));
    expect(frequentSmallPurchases(six)).toHaveLength(1);
  });
});

describe("topMerchants", () => {
  const data = [
    exp("2026-11", 1000, "Alimentação", "A"),
    exp("2026-11", 3000, "Mercado", "B"),
    exp("2026-11", 2000, "Mercado", "B"),
    exp("2026-11", 1000, "Alimentação", "C"),
  ];
  it("ordena por total, com contagem e participação", () => {
    const r = topMerchants(data, 2);
    expect(r.map((m) => m.merchant)).toEqual(["B", "A"]);
    expect(r[0]).toMatchObject({ totalCents: 5000, count: 2, category: "Mercado" });
    expect(r[0]!.share).toBeCloseTo(5000 / 7000);
  });
  it("respeita limit e lista vazia", () => {
    expect(topMerchants(data, 10)).toHaveLength(3);
    expect(topMerchants([], 5)).toEqual([]);
    expect(topMerchants(data, 0)).toEqual([]);
  });
});

describe("buildInsights", () => {
  const base = {
    month: "2026-11",
    previousMonth: "2026-10",
    now: NOW,
  };
  const small = Array.from({ length: 8 }, () =>
    exp("2026-11", 2400, "Alimentação", "Padaria"),
  );
  const prev = [exp("2026-10", 10_000, "Alimentação", "Padaria")];

  it("projeção acima da meta vira alerta e vem primeiro", () => {
    const r = buildInsights({
      ...base,
      expenses: [...small, ...prev],
      budgetCents: 50_000,
    });
    expect(r[0]!.tone).toBe("alerta");
    expect(r[0]!.id).toBe("meta-projecao");
    expect(r[0]!.title).toContain("acima da meta");
    expect(r.length).toBeLessThanOrEqual(6);
    expect(r.some((i) => i.id === "meta-por-dia")).toBe(true);
    expect(r.some((i) => i.id.startsWith("compras-pequenas"))).toBe(true);
    expect(r.some((i) => i.id === "maior-gasto")).toBe(true);
    const tones = r.map((i) => i.tone);
    expect(tones).toEqual(
      [...tones].sort(
        (a, b) =>
          ["alerta", "neutro", "positivo"].indexOf(a) -
          ["alerta", "neutro", "positivo"].indexOf(b),
      ),
    );
  });
  it("projeção abaixo da meta é positiva", () => {
    const r = buildInsights({
      ...base,
      expenses: [exp("2026-11", 1000)],
      budgetCents: 90_000,
    });
    expect(r.find((i) => i.id === "meta-projecao")!.tone).toBe("positivo");
  });
  it("meta estourada gera alerta sem 'por dia'", () => {
    const r = buildInsights({
      ...base,
      expenses: [exp("2026-11", 60_000)],
      budgetCents: 50_000,
    });
    expect(r[0]!.id).toBe("meta-estourada");
    expect(r.some((i) => i.id === "meta-por-dia")).toBe(false);
  });
  it("sem meta, omite insights de meta", () => {
    const r = buildInsights({
      ...base,
      expenses: [...small, ...prev],
      budgetCents: null,
    });
    expect(r.some((i) => i.id.startsWith("meta"))).toBe(false);
    expect(r.length).toBeGreaterThan(0);
  });
  it("mês passado usa fechamento real", () => {
    const r = buildInsights({
      expenses: [exp("2026-10", 120_000)],
      month: "2026-10",
      previousMonth: "2026-09",
      budgetCents: 90_000,
      now: NOW,
    });
    expect(r[0]!.id).toBe("meta-fechamento");
    expect(r[0]!.title).toContain("acima da meta");
  });
  it("destaca categoria que subiu e a que caiu", () => {
    const r = buildInsights({
      ...base,
      budgetCents: null,
      expenses: [
        exp("2026-11", 13_500, "Alimentação"),
        exp("2026-11", 1000, "Mercado"),
        exp("2026-10", 10_000, "Alimentação"),
        exp("2026-10", 5000, "Mercado"),
      ],
    });
    const up = r.find((i) => i.id === "categoria-subiu-Alimentação")!;
    expect(up.title).toContain("35%");
    expect(up.title).toContain("outubro");
    expect(r.find((i) => i.id === "categoria-caiu-Mercado")!.tone).toBe("positivo");
  });
  it("mês sem compras não gera insights", () => {
    expect(buildInsights({ ...base, expenses: [], budgetCents: 90_000 })).toEqual([]);
    expect(
      buildInsights({
        ...base,
        month: "2026-12",
        previousMonth: "2026-11",
        expenses: [],
        budgetCents: 90_000,
      }),
    ).toEqual([]);
  });
});

describe("confiabilidade da projeção", () => {
  const early = new Date("2026-11-03T15:00:00Z"); // dia 3 em São Paulo

  it("não é confiável nos primeiros dias do mês atual, mas é a partir do 5º dia", () => {
    const expenses = [exp("2026-11", 90_600)];
    expect(projectMonthEnd(expenses, "2026-11", early).reliable).toBe(false);
    expect(
      projectMonthEnd(expenses, "2026-11", new Date("2026-11-05T15:00:00Z")).reliable,
    ).toBe(true);
  });

  it("mês passado é confiável e mês futuro não", () => {
    expect(projectMonthEnd([exp("2026-10", 100)], "2026-10", NOW).reliable).toBe(true);
    expect(projectMonthEnd([], "2026-12", NOW).reliable).toBe(false);
  });

  it("não sugere projeção nos primeiros dias, mas mantém o quanto pode gastar por dia", () => {
    const ids = buildInsights({
      expenses: [exp("2026-11", 50_000)],
      month: "2026-11",
      previousMonth: "2026-10",
      budgetCents: 90_000,
      now: early,
    }).map((i) => i.id);
    expect(ids).not.toContain("meta-projecao");
    expect(ids).toContain("meta-por-dia");
  });
});
