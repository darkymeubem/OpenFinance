import { describe, expect, it } from "vitest";
import { buildHref, firstParam, flattenQuery } from "./query";

describe("query helpers", () => {
  it("pega o primeiro valor e achata searchParams", () => {
    expect(firstParam(["a", "b"])).toBe("a");
    expect(firstParam(undefined)).toBeUndefined();
    expect(
      flattenQuery({ mes: "2026-11", vista: ["bolhas", "barras"], x: undefined }),
    ).toEqual({
      mes: "2026-11",
      vista: "bolhas",
      x: undefined,
    });
  });

  it("monta o href omitindo parâmetros vazios", () => {
    expect(buildHref("/", {})).toBe("/");
    expect(buildHref("/", { mes: undefined, vista: "" })).toBe("/");
    expect(buildHref("/historico", { mes: "2026-11", q: "pão & café" })).toBe(
      "/historico?mes=2026-11&q=p%C3%A3o+%26+caf%C3%A9",
    );
  });

  it("troca só um parâmetro mantendo os outros", () => {
    const query = { mes: "2026-11", vista: "barras" };
    expect(buildHref("/", { ...query, vista: "bolhas" })).toBe(
      "/?mes=2026-11&vista=bolhas",
    );
    expect(buildHref("/", { ...query, vista: undefined })).toBe("/?mes=2026-11");
  });
});
