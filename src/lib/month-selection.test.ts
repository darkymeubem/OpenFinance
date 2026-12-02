import { describe, expect, it } from "vitest";
import { resolveMonth, withMonth } from "./month-selection";

const available = ["2026-12", "2026-11", "2026-10"];

describe("resolveMonth", () => {
  it("aceita um mês disponível", () => {
    expect(resolveMonth("2026-11", available, "2026-12")).toBe("2026-11");
  });

  it("volta ao mês atual para valores ausentes, malformados ou indisponíveis", () => {
    expect(resolveMonth(undefined, available, "2026-12")).toBe("2026-12");
    expect(resolveMonth("lixo", available, "2026-12")).toBe("2026-12");
    expect(resolveMonth("2020-01", available, "2026-12")).toBe("2026-12");
    expect(resolveMonth(["2026-10", "2026-11"], available, "2026-12")).toBe("2026-10");
  });
});

describe("withMonth", () => {
  it("omite o parâmetro quando é o mês atual", () => {
    expect(withMonth("/compras", "2026-12", "2026-12")).toBe("/compras");
    expect(withMonth("/compras", "2026-11", "2026-12")).toBe("/compras?mes=2026-11");
  });
});
