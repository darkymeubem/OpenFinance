"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addPlan, removePlan, setPlanStatus } from "@/data/plan-store";
import { isMonthKey } from "@/domain/expense";
import { PLAN_STATUSES, parseNewPlan, planMonth, type PlanStatus } from "@/domain/plans";
import { monthKeyOf } from "@/domain/months";
import { buildHref } from "@/lib/query";

const PATH = "/planejar";

const text = (data: FormData, key: string): string => {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
};

function back(month: string, error?: string): never {
  const current = monthKeyOf(new Date());
  revalidatePath(PATH);
  redirect(
    buildHref(PATH, {
      mes: isMonthKey(month) && month !== current ? month : undefined,
      erro: error,
    }),
  );
}

export async function createPlan(data: FormData): Promise<void> {
  const parsed = parseNewPlan({
    nome: text(data, "nome"),
    valor: text(data, "valor"),
    data: text(data, "data"),
    categoria: text(data, "categoria"),
  });
  if (!parsed.ok) back(text(data, "mes"), parsed.error);
  await addPlan(parsed.plan);
  back(planMonth(parsed.plan));
}

export async function changePlanStatus(data: FormData): Promise<void> {
  const status = text(data, "status");
  if (!(PLAN_STATUSES as readonly string[]).includes(status)) back(text(data, "mes"));
  await setPlanStatus(text(data, "id"), status as PlanStatus);
  back(text(data, "mes"));
}

export async function deletePlan(data: FormData): Promise<void> {
  await removePlan(text(data, "id"));
  back(text(data, "mes"));
}
