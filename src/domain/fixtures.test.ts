import { describe, expect, it } from "vitest";
import { generateFixtureExpenses } from "./fixtures";
import { isMonthKey } from "./expense";
import { monthKeyOf } from "./months";

const NOW = new Date("2026-12-02T18:00:00Z");

describe("generateFixtureExpenses", () => {
  const data = generateFixtureExpenses(NOW);

  it("é determinístico para o mesmo instante", () => {
    expect(generateFixtureExpenses(NOW)).toEqual(data);
  });

  it("gera compras válidas, em ordem decrescente e sem datas futuras", () => {
    expect(data.length).toBeGreaterThan(40);
    for (const e of data) {
      expect(isMonthKey(e.month)).toBe(true);
      expect(monthKeyOf(new Date(e.date))).toBe(e.month);
      expect(e.amountCents).toBeGreaterThan(0);
      expect(Number.isInteger(e.amountCents)).toBe(true);
      expect(new Date(e.date).getTime()).toBeLessThanOrEqual(NOW.getTime());
    }
    const dates = data.map((e) => e.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("tem ids únicos e cobre seis meses", () => {
    expect(new Set(data.map((e) => e.id)).size).toBe(data.length);
    expect(new Set(data.map((e) => e.month)).size).toBe(6);
  });
});
