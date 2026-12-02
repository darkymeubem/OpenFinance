import { describe, expect, it } from "vitest";
import {
  categoryComparison,
  cumulativeByDay,
  daysInMonth,
  elapsedDays,
  layoutBubbles,
  monthWindow,
  parseCategoryView,
  parseRange,
} from "./charts";
import type { Expense } from "./expense";

let counter = 0;
const expense = (iso: string, amountCents: number, category = "Outros"): Expense => ({
  id: `c-${++counter}`,
  date: iso,
  month: iso.slice(0, 7),
  merchant: "Loja Teste",
  amountCents,
  category,
  card: "Cartão Teste",
});

describe("parseRange / parseCategoryView", () => {
  it("aceita só valores conhecidos, com padrão", () => {
    expect(parseRange("12")).toBe(12);
    expect(parseRange("6")).toBe(6);
    expect(parseRange(undefined)).toBe(6);
    expect(parseRange("24")).toBe(6);
    expect(parseRange(["12", "6"])).toBe(12);
    expect(parseCategoryView("bolhas")).toBe("bolhas");
    expect(parseCategoryView("barras")).toBe("barras");
    expect(parseCategoryView("x")).toBe("barras");
    expect(parseCategoryView(undefined)).toBe("barras");
  });
});

describe("monthWindow", () => {
  it("termina no mês atual", () => {
    const w = monthWindow("2026-11", "2026-12", 6);
    expect(w).toEqual(["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]);
  });

  it("cruza o ano e tem 12 meses", () => {
    const w = monthWindow("2026-02", "2026-02", 12);
    expect(w).toHaveLength(12);
    expect(w[0]).toBe("2025-03");
    expect(w.at(-1)).toBe("2026-02");
  });

  it("desloca para incluir um mês selecionado fora da janela", () => {
    expect(monthWindow("2026-01", "2026-12", 6)).toEqual([
      "2026-01",
      "2026-02",
      "2026-03",
      "2026-04",
      "2026-05",
      "2026-06",
    ]);
    expect(monthWindow("2027-02", "2026-12", 6).at(-1)).toBe("2027-02");
  });
});

describe("daysInMonth / elapsedDays", () => {
  it("conta os dias, inclusive em ano bissexto", () => {
    expect(daysInMonth("2026-02")).toBe(28);
    expect(daysInMonth("2028-02")).toBe(29);
    expect(daysInMonth("2026-12")).toBe(31);
  });

  it("usa o dia de hoje no fuso de São Paulo", () => {
    // 01:00 UTC de 3/dez ainda é 2/dez em São Paulo.
    const now = new Date("2026-12-03T01:00:00Z");
    expect(elapsedDays("2026-12", now)).toBe(2);
    expect(elapsedDays("2026-11", now)).toBe(30);
    expect(elapsedDays("2027-01", now)).toBe(0);
  });
});

describe("cumulativeByDay", () => {
  const list = [
    expense("2026-11-01T15:00:00.000Z", 1000),
    expense("2026-11-01T18:00:00.000Z", 500),
    expense("2026-11-04T15:00:00.000Z", 2000),
    expense("2026-10-02T15:00:00.000Z", 9999),
  ];

  it("acumula por dia e repete o acumulado em dias sem compra", () => {
    const c = cumulativeByDay(list, "2026-11");
    expect(c).toHaveLength(30);
    expect(c.slice(0, 5)).toEqual([1500, 1500, 1500, 3500, 3500]);
    expect(c.at(-1)).toBe(3500);
  });

  it("respeita upToDay e seus limites", () => {
    expect(cumulativeByDay(list, "2026-11", 4)).toEqual([1500, 1500, 1500, 3500]);
    expect(cumulativeByDay(list, "2026-11", 99)).toHaveLength(30);
    expect(cumulativeByDay(list, "2026-11", 0)).toEqual([]);
  });

  it("usa o dia local: 23h em São Paulo cai no mesmo dia", () => {
    const late = [expense("2026-11-10T02:30:00.000Z", 700)]; // 9/nov 23:30 BRT
    late[0]!.month = "2026-11";
    const c = cumulativeByDay(late, "2026-11");
    expect(c[8]).toBe(700);
    expect(c[7]).toBe(0);
  });

  it("mês sem gastos é só zeros", () => {
    expect(cumulativeByDay([], "2026-02")).toEqual(new Array(28).fill(0));
  });
});

describe("categoryComparison", () => {
  it("compara por categoria, inclusive as que só existem em um mês", () => {
    const cur = [
      expense("2026-11-02T15:00:00Z", 5000, "Mercado"),
      expense("2026-11-03T15:00:00Z", 1000, "Saúde"),
    ];
    const prev = [
      expense("2026-10-02T15:00:00Z", 4000, "Mercado"),
      expense("2026-10-05T15:00:00Z", 6000, "Transporte"),
    ];
    expect(categoryComparison(cur, prev)).toEqual([
      { category: "Transporte", currentCents: 0, previousCents: 6000, deltaCents: -6000 },
      { category: "Mercado", currentCents: 5000, previousCents: 4000, deltaCents: 1000 },
      { category: "Saúde", currentCents: 1000, previousCents: 0, deltaCents: 1000 },
    ]);
  });

  it("vazio quando não há gastos", () => {
    expect(categoryComparison([], [])).toEqual([]);
  });
});

describe("layoutBubbles", () => {
  const items = [
    { key: "a", value: 90000 },
    { key: "b", value: 40000 },
    { key: "c", value: 40000 },
    { key: "d", value: 15000 },
    { key: "e", value: 8000 },
    { key: "f", value: 1000 },
    { key: "g", value: 500 },
  ];

  it("não sobrepõe bolhas e cabe no viewBox", () => {
    const { bubbles, width, height } = layoutBubbles(items);
    for (let i = 0; i < bubbles.length; i++) {
      const a = bubbles[i]!;
      expect(a.x - a.r).toBeGreaterThanOrEqual(-1e-6);
      expect(a.x + a.r).toBeLessThanOrEqual(width + 1e-6);
      expect(a.y - a.r).toBeGreaterThanOrEqual(-1e-6);
      expect(a.y + a.r).toBeLessThanOrEqual(height + 1e-6);
      for (let j = i + 1; j < bubbles.length; j++) {
        const b = bubbles[j]!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.r + b.r - 1e-6);
      }
    }
  });

  it("é determinístico e independe da ordem de entrada", () => {
    expect(layoutBubbles(items)).toEqual(layoutBubbles(items));
    expect(layoutBubbles([...items].reverse())).toEqual(layoutBubbles(items));
  });

  it("ordena por total (decrescente) e a área é proporcional ao valor", () => {
    const { bubbles } = layoutBubbles(items, { minRadiusRatio: 0 });
    expect(bubbles.map((b) => b.key)).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
    const [a, b] = bubbles;
    expect((b!.r * b!.r) / (a!.r * a!.r)).toBeCloseTo(40000 / 90000, 6);
  });

  it("lida com 0 e 1 categoria", () => {
    expect(layoutBubbles([])).toEqual({ width: 320, height: 0, bubbles: [] });
    expect(layoutBubbles([{ key: "x", value: 0 }]).bubbles).toEqual([]);
    const one = layoutBubbles([{ key: "x", value: 123 }]);
    expect(one.bubbles).toHaveLength(1);
    expect(one.bubbles[0]!.x).toBeCloseTo(160, 6);
    expect(one.height).toBeGreaterThan(0);
  });
});
