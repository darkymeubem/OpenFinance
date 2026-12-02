import { describe, expect, it } from "vitest";
import { dayKeyOf, monthKeyOf, monthRange, shiftMonth } from "./months";

describe("monthKeyOf", () => {
  it("usa o fuso de São Paulo na virada do mês", () => {
    // 01/12 01:30 UTC ainda é 30/11 22:30 em São Paulo.
    expect(monthKeyOf(new Date("2026-12-01T01:30:00Z"))).toBe("2026-11");
    expect(monthKeyOf(new Date("2026-12-01T03:00:00Z"))).toBe("2026-12");
  });
});

describe("dayKeyOf", () => {
  it("usa o fuso de São Paulo", () => {
    expect(dayKeyOf("2026-12-01T01:30:00Z")).toBe("2026-11-30");
  });
});

describe("shiftMonth", () => {
  it("atravessa viradas de ano nos dois sentidos", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-03", -15)).toBe("2024-12");
  });

  it("rejeita mês inválido", () => {
    expect(() => shiftMonth("2026-13", 1)).toThrow();
  });
});

describe("monthRange", () => {
  it("é inclusivo e crescente", () => {
    expect(monthRange("2026-11", "2027-02")).toEqual([
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
    ]);
  });

  it("devolve um mês quando início e fim coincidem", () => {
    expect(monthRange("2026-05", "2026-05")).toEqual(["2026-05"]);
  });
});
