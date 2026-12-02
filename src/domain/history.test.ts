import { describe, expect, it } from "vitest";
import type { Expense } from "./expense";
import {
  filterExpenses,
  normalizeSearch,
  paginate,
  parseHistoryParams,
  sortExpenses,
} from "./history";

const make = (
  id: string,
  merchant: string,
  amountCents: number,
  date: string,
  category = "Alimentação",
): Expense => ({
  id,
  merchant,
  amountCents,
  date,
  month: date.slice(0, 7),
  category,
  card: "Cartão Demo",
});

const expenses = [
  make("1", "Padaria Estrela", 1000, "2026-11-10T15:00:00Z"),
  make("2", "Mercado Bom Preço", 5000, "2026-11-12T15:00:00Z", "Mercado"),
  make("3", "Café São João", 1000, "2026-10-05T15:00:00Z"),
  make("4", "Farmácia Vida", 2500, "2026-10-05T18:00:00Z", "Saúde"),
];

describe("normalizeSearch", () => {
  it("remove acentos, caixa e espaços extras", () => {
    expect(normalizeSearch("  CAFÉ   São  João ")).toBe("cafe sao joao");
  });
  it("normaliza formas decompostas", () => {
    expect(normalizeSearch("Café")).toBe("cafe");
  });
});

describe("filterExpenses", () => {
  it("filtra por mês", () => {
    expect(filterExpenses(expenses, { month: "2026-10" }).map((e) => e.id)).toEqual([
      "3",
      "4",
    ]);
  });
  it("'todos' mantém todo o período", () => {
    expect(filterExpenses(expenses, { month: "todos" })).toHaveLength(4);
  });
  it("busca sem diferenciar acentos nem caixa", () => {
    expect(
      filterExpenses(expenses, { month: "todos", query: "CAFE" }).map((e) => e.id),
    ).toEqual(["3"]);
    expect(
      filterExpenses(expenses, { month: "todos", query: "farmacia" }).map((e) => e.id),
    ).toEqual(["4"]);
  });
  it("busca por trecho no meio", () => {
    expect(filterExpenses(expenses, { month: "todos", query: "bom pre" })).toHaveLength(
      1,
    );
  });
  it("combina categoria e busca; categoria exige nome exato", () => {
    expect(
      filterExpenses(expenses, { month: "todos", category: "Mercado", query: "mercado" }),
    ).toHaveLength(1);
    expect(
      filterExpenses(expenses, { month: "todos", category: "mercado" }),
    ).toHaveLength(0);
  });
  it("trata metacaracteres como texto literal", () => {
    expect(filterExpenses(expenses, { month: "todos", query: ".*" })).toHaveLength(0);
    expect(filterExpenses(expenses, { month: "todos", query: "<script>" })).toHaveLength(
      0,
    );
  });
});

describe("sortExpenses", () => {
  it("recentes e antigas", () => {
    expect(sortExpenses(expenses, "recentes").map((e) => e.id)).toEqual([
      "2",
      "1",
      "4",
      "3",
    ]);
    expect(sortExpenses(expenses, "antigas").map((e) => e.id)).toEqual([
      "3",
      "4",
      "1",
      "2",
    ]);
  });
  it("maior e menor, desempatando por data mais recente", () => {
    expect(sortExpenses(expenses, "maior").map((e) => e.id)).toEqual([
      "2",
      "4",
      "1",
      "3",
    ]);
    expect(sortExpenses(expenses, "menor").map((e) => e.id)).toEqual([
      "1",
      "3",
      "4",
      "2",
    ]);
  });
  it("é estável para empates totais e não altera a entrada", () => {
    const same = [
      make("a", "X", 100, "2026-11-01T10:00:00Z"),
      make("b", "Y", 100, "2026-11-01T10:00:00Z"),
      make("c", "Z", 100, "2026-11-01T10:00:00Z"),
    ];
    const copy = [...same];
    expect(sortExpenses(same, "maior").map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(same).toEqual(copy);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 45 }, (_, i) => i);
  it("devolve a página pedida", () => {
    const p = paginate(items, 2, 20);
    expect(p).toMatchObject({ page: 2, pageCount: 3, total: 45 });
    expect(p.items[0]).toBe(20);
    expect(paginate(items, 3, 20).items).toHaveLength(5);
  });
  it("faz clamp de páginas fora do intervalo", () => {
    expect(paginate(items, 99, 20).page).toBe(3);
    expect(paginate(items, 0, 20).page).toBe(1);
    expect(paginate(items, -4, 20).page).toBe(1);
    expect(paginate(items, Number.NaN, 20).page).toBe(1);
  });
  it("lista vazia tem uma página", () => {
    expect(paginate([], 5, 20)).toEqual({ items: [], page: 1, pageCount: 1, total: 0 });
  });
});

describe("parseHistoryParams", () => {
  const options = {
    months: ["2026-11", "2026-10"],
    categories: ["Alimentação", "Mercado"],
    currentMonth: "2026-11",
  };
  it("usa os padrões sem parâmetros", () => {
    expect(parseHistoryParams({}, options)).toEqual({
      month: "2026-11",
      category: undefined,
      query: "",
      order: "recentes",
      page: 1,
    });
  });
  it("aceita valores válidos", () => {
    expect(
      parseHistoryParams(
        { mes: "todos", categoria: "Mercado", q: " café ", ordem: "maior", pagina: "3" },
        options,
      ),
    ).toEqual({
      month: "todos",
      category: "Mercado",
      query: "café",
      order: "maior",
      page: 3,
    });
    expect(parseHistoryParams({ mes: "2026-10" }, options).month).toBe("2026-10");
  });
  it("valores inválidos caem no padrão", () => {
    const p = parseHistoryParams(
      {
        mes: "2020-01",
        categoria: "mercado",
        ordem: "__proto__",
        pagina: "-1",
      },
      options,
    );
    expect(p).toMatchObject({
      month: "2026-11",
      category: undefined,
      order: "recentes",
      page: 1,
    });
    expect(parseHistoryParams({ mes: "2026-13" }, options).month).toBe("2026-11");
    expect(parseHistoryParams({ pagina: "1e3" }, options).page).toBe(1);
    expect(parseHistoryParams({ pagina: "2.5" }, options).page).toBe(1);
    expect(parseHistoryParams({ pagina: "abc" }, options).page).toBe(1);
  });
  it("usa o primeiro valor de parâmetros repetidos", () => {
    expect(parseHistoryParams({ ordem: ["menor", "maior"] }, options).order).toBe(
      "menor",
    );
  });
  it("limita página enorme, tamanho da busca e remove controles", () => {
    expect(parseHistoryParams({ pagina: "999999999" }, options).page).toBe(100_000);
    expect(parseHistoryParams({ pagina: "99999999999999999999" }, options).page).toBe(1);
    expect(parseHistoryParams({ q: "a".repeat(500) }, options).query).toHaveLength(80);
    expect(parseHistoryParams({ q: "a\u0000b\nc" }, options).query).toBe("a b c");
  });
  it("mantém texto malicioso como texto inofensivo", () => {
    const q = "<img src=x onerror=alert(1)>";
    expect(parseHistoryParams({ q }, options).query).toBe(q);
  });
});
