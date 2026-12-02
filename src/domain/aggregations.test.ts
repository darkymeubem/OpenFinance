import { describe, expect, it } from "vitest";
import {
  expensesOfMonth,
  monthlyTotals,
  percentChange,
  selectableMonths,
  sumCents,
  totalsByCategory,
} from "./aggregations";
import type { Expense } from "./expense";

let counter = 0;
const expense = (month: string, amountCents: number, category = "Outros"): Expense => ({
  id: `t-${++counter}`,
  date: `${month}-10T15:00:00.000Z`,
  month,
  merchant: "Loja Teste",
  amountCents,
  category,
  card: "Cartão Teste",
});

describe("sumCents / expensesOfMonth", () => {
  it("soma em centavos sem erro de ponto flutuante", () => {
    const list = [expense("2026-11", 10), expense("2026-11", 20)];
    expect(sumCents(list)).toBe(30);
  });

  it("filtra pelo mês", () => {
    const list = [expense("2026-10", 100), expense("2026-11", 200)];
    expect(expensesOfMonth(list, "2026-11")).toHaveLength(1);
  });
});

describe("totalsByCategory", () => {
  it("agrupa, ordena do maior para o menor e calcula a participação", () => {
    const list = [
      expense("2026-11", 3000, "Mercado"),
      expense("2026-11", 1000, "Alimentação"),
      expense("2026-11", 1000, "Alimentação"),
    ];
    const result = totalsByCategory(list);
    expect(result.map((r) => r.category)).toEqual(["Mercado", "Alimentação"]);
    expect(result[0]).toMatchObject({ totalCents: 3000, count: 1 });
    expect(result[0]!.share).toBeCloseTo(0.6);
    expect(result[1]!.share).toBeCloseTo(0.4);
  });

  it("desempata por nome e lida com lista vazia", () => {
    const list = [expense("2026-11", 500, "B"), expense("2026-11", 500, "A")];
    expect(totalsByCategory(list).map((r) => r.category)).toEqual(["A", "B"]);
    expect(totalsByCategory([])).toEqual([]);
  });
});

describe("monthlyTotals", () => {
  it("preenche meses sem compras com zero", () => {
    const list = [expense("2026-09", 100), expense("2026-11", 300)];
    expect(monthlyTotals(list)).toEqual([
      { month: "2026-09", totalCents: 100 },
      { month: "2026-10", totalCents: 0 },
      { month: "2026-11", totalCents: 300 },
    ]);
  });

  it("estende até o mês informado e devolve vazio sem dados", () => {
    expect(monthlyTotals([expense("2026-11", 100)], "2026-12").at(-1)).toEqual({
      month: "2026-12",
      totalCents: 0,
    });
    expect(monthlyTotals([])).toEqual([]);
  });
});

describe("selectableMonths", () => {
  it("lista do mais recente ao mais antigo e inclui o mês atual vazio", () => {
    const list = [expense("2026-09", 100), expense("2026-10", 100)];
    expect(selectableMonths(list, "2026-12")).toEqual([
      "2026-12",
      "2026-11",
      "2026-10",
      "2026-09",
    ]);
  });

  it("devolve só o mês atual quando não há dados", () => {
    expect(selectableMonths([], "2026-12")).toEqual(["2026-12"]);
  });
});

describe("percentChange", () => {
  it("calcula a variação e trata base zero", () => {
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(50, 100)).toBe(-50);
    expect(percentChange(100, 0)).toBeNull();
  });
});
