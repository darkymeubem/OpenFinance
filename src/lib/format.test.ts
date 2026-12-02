import { describe, expect, it } from "vitest";
import { formatBRL, formatMonthChip, formatMonthLong, formatTime } from "./format";

const plain = (s: string) => s.replace(/\s/g, " ");

describe("format", () => {
  it("formata centavos em reais", () => {
    expect(plain(formatBRL(123456))).toBe("R$ 1.234,56");
    expect(plain(formatBRL(5))).toBe("R$ 0,05");
  });

  it("formata meses em português", () => {
    expect(formatMonthLong("2026-11")).toBe("novembro de 2026");
    expect(formatMonthChip("2026-11")).toBe("nov/26");
  });

  it("formata a hora no fuso de São Paulo", () => {
    expect(formatTime("2026-11-27T17:35:00Z")).toBe("14:35");
  });
});
