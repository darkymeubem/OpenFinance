import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { addPlan, readPlans, removePlan, setPlanStatus } from "./plan-store";

let dir: string;
const input = {
  name: "Aliança",
  amountCents: 40000,
  date: "2026-12-20",
  category: "Presentes",
};

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "planos-"));
  process.env.PLANS_FILE = path.join(dir, "sub", "planos.json");
});

afterEach(async () => {
  delete process.env.PLANS_FILE;
  await rm(dir, { recursive: true, force: true });
});

describe("plan-store", () => {
  it("sem arquivo, devolve lista vazia", async () => {
    expect(await readPlans()).toEqual([]);
  });

  it("adiciona, muda o status e remove", async () => {
    await addPlan(input);
    const [created] = await readPlans();
    expect(created).toMatchObject({ ...input, status: "planejado" });

    await setPlanStatus(created!.id, "pago");
    expect((await readPlans())[0]!.status).toBe("pago");

    await removePlan(created!.id);
    expect(await readPlans()).toEqual([]);
  });

  it("gravações simultâneas não se perdem", async () => {
    await Promise.all(
      Array.from({ length: 10 }, (_, i) => addPlan({ ...input, name: `P${i}` })),
    );
    expect(await readPlans()).toHaveLength(10);
  });

  it("arquivo corrompido gera erro claro e não é sobrescrito", async () => {
    await addPlan(input);
    const file = process.env.PLANS_FILE!;
    await writeFile(file, '[{"id":"x"}]');
    await expect(readPlans()).rejects.toThrow(/inválido/);
    await expect(addPlan(input)).rejects.toThrow(/inválido/);
    expect(await readFile(file, "utf8")).toBe('[{"id":"x"}]');
  });
});
