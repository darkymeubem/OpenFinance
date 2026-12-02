import type { Expense } from "@/domain/expense";
import { generateFixtureExpenses } from "@/domain/fixtures";
import { loadConfig } from "@/lib/config";

/** Fonte de dados das compras. A UI só conhece esta interface. */
export interface ExpenseRepository {
  /** Todas as compras, da mais recente para a mais antiga. */
  list(): Promise<Expense[]>;
}

class FixtureExpenseRepository implements ExpenseRepository {
  async list(): Promise<Expense[]> {
    return generateFixtureExpenses();
  }
}

export function getExpenseRepository(): ExpenseRepository {
  const { DATA_SOURCE } = loadConfig();
  switch (DATA_SOURCE) {
    case "fixtures":
      return new FixtureExpenseRepository();
    case "sheets":
      throw new Error("DATA_SOURCE=sheets ainda não foi implementado.");
  }
}

export const isDemoData = (): boolean => loadConfig().DATA_SOURCE === "fixtures";
