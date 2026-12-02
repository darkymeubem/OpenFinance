import { describe, expect, it } from "vitest";
import type { Expense } from "./expense";
import { monthKpis } from "./kpis";

const expense = (id: string, amountCents: number, month = "2026-11"): Expense => ({
  id,
  date: `${month}-10T15:00:00.000Z`,
  month,
  merchant: `Loja ${id}`,
  amountCents,
  category: "outros",
  card: "Cartão",
});

const sample = [expense("a", 1000), expense("b", 5000), expense("c", 3001)];

describe("monthKpis", () => {
  it("mês atual divide pelo dia de hoje em São Paulo", () => {
    const k = monthKpis(sample, "2026-11", new Date("2026-11-10T15:00:00Z"));
    expect(k.totalCents).toBe(9001);
    expect(k.purchaseCount).toBe(3);
    expect(k.averagePerDayCents).toBe(900); // 9001 / 10
    expect(k.averageTicketCents).toBe(3000); // 9001 / 3
    expect(k.largest?.id).toBe("b");
  });

  it("mês passado divide pelos dias do mês", () => {
    const k = monthKpis(sample, "2026-11", new Date("2026-12-20T15:00:00Z"));
    expect(k.averagePerDayCents).toBe(300); // 9001 / 30
  });

  it("fevereiro bissexto tem 29 dias", () => {
    const k = monthKpis(
      [expense("x", 2900, "2028-02")],
      "2028-02",
      new Date("2028-03-05T12:00:00Z"),
    );
    expect(k.averagePerDayCents).toBe(100);
  });

  it("mês vazio zera tudo", () => {
    const k = monthKpis([], "2026-11", new Date("2026-11-10T15:00:00Z"));
    expect(k).toEqual({
      totalCents: 0,
      purchaseCount: 0,
      averagePerDayCents: 0,
      averageTicketCents: 0,
      largest: null,
    });
  });

  it("mês futuro tem média por dia 0", () => {
    const k = monthKpis(
      [expense("f", 1000, "2027-01")],
      "2027-01",
      new Date("2026-11-10T15:00:00Z"),
    );
    expect(k.averagePerDayCents).toBe(0);
    expect(k.averageTicketCents).toBe(1000);
  });

  it("virada de mês no fuso: 01/12 00:30 UTC ainda é 30/11 em São Paulo", () => {
    const now = new Date("2026-12-01T00:30:00Z");
    expect(monthKpis(sample, "2026-11", now).averagePerDayCents).toBe(300); // 30 de 30 dias
    expect(
      monthKpis([expense("d", 600, "2026-12")], "2026-12", now).averagePerDayCents,
    ).toBe(0);
    const later = new Date("2026-12-01T03:00:00Z"); // 00:00 em SP, já dezembro
    expect(
      monthKpis([expense("d", 600, "2026-12")], "2026-12", later).averagePerDayCents,
    ).toBe(600);
  });

  it("maior compra: empate fica com a primeira", () => {
    const k = monthKpis(
      [expense("p", 500), expense("q", 500)],
      "2026-11",
      new Date("2026-11-10T15:00:00Z"),
    );
    expect(k.largest?.id).toBe("p");
  });
});
