import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { planSchema, type NewPlan, type Plan, type PlanStatus } from "@/domain/plans";

/** Arquivo local com os gastos planejados. Fica em /data, que o Git ignora. */
const filePath = (): string =>
  process.env.PLANS_FILE || path.join(process.cwd(), "data", "planos.json");

const fileSchema = z.array(planSchema);

export async function readPlans(): Promise<Plan[]> {
  let text: string;
  try {
    text = await fs.readFile(filePath(), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const parsed = fileSchema.safeParse(JSON.parse(text));
  if (!parsed.success) {
    throw new Error(`Arquivo de planos inválido (${filePath()}). Corrija ou apague-o.`);
  }
  return parsed.data;
}

// Serializa as gravações: duas ações simultâneas não podem perder uma à outra.
let queue: Promise<unknown> = Promise.resolve();

function mutate(change: (plans: Plan[]) => Plan[]): Promise<void> {
  const run = async () => {
    const next = change(await readPlans());
    const target = filePath();
    await fs.mkdir(path.dirname(target), { recursive: true });
    const tmp = `${target}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`, "utf8");
    await fs.rename(tmp, target);
  };
  const result = queue.then(run, run);
  queue = result.catch(() => undefined);
  return result;
}

export const addPlan = (input: NewPlan): Promise<void> =>
  mutate((plans) => [...plans, { ...input, id: randomUUID(), status: "planejado" }]);

export const setPlanStatus = (id: string, status: PlanStatus): Promise<void> =>
  mutate((plans) => plans.map((p) => (p.id === id ? { ...p, status } : p)));

export const removePlan = (id: string): Promise<void> =>
  mutate((plans) => plans.filter((p) => p.id !== id));
