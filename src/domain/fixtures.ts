import type { Expense } from "./expense";
import { monthKeyOf, shiftMonth } from "./months";

/**
 * Dados FICTÍCIOS para desenvolvimento e testes. Nada aqui vem da planilha real.
 * Os estabelecimentos e valores são inventados e a geração é determinística.
 */

interface MerchantTemplate {
  name: string;
  category: string;
  minCents: number;
  maxCents: number;
}

const MERCHANTS: readonly MerchantTemplate[] = [
  { name: "Padaria Estrela", category: "Alimentação", minCents: 1200, maxCents: 4500 },
  {
    name: "Restaurante Sabor Caseiro",
    category: "Alimentação",
    minCents: 3500,
    maxCents: 9800,
  },
  { name: "Burger Quintal", category: "Alimentação", minCents: 2800, maxCents: 7200 },
  { name: "Mercado Bom Preço", category: "Mercado", minCents: 6000, maxCents: 32000 },
  { name: "Atacadão Central", category: "Mercado", minCents: 15000, maxCents: 48000 },
  { name: "Corrida Ligeirinho", category: "Transporte", minCents: 900, maxCents: 3800 },
  { name: "Posto Boa Viagem", category: "Transporte", minCents: 9000, maxCents: 22000 },
  { name: "Farmácia Vida", category: "Saúde", minCents: 2200, maxCents: 14000 },
  { name: "Livraria Folha Solta", category: "Outros", minCents: 3500, maxCents: 12000 },
  { name: "Cinema Tela Grande", category: "Outros", minCents: 2800, maxCents: 7000 },
];

const CARD = "Cartão Demo";
const MONTHS_BACK = 6;
// America/Sao_Paulo é UTC-3 o ano todo (sem horário de verão desde 2019).
const SAO_PAULO_UTC_OFFSET_HOURS = 3;

/** PRNG pequeno e determinístico (mulberry32). */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateFixtureExpenses(now: Date = new Date()): Expense[] {
  const random = createRandom(2910);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
  const currentMonth = monthKeyOf(now);
  const todayDay = Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
    }).format(now),
  );

  const expenses: Omit<Expense, "id">[] = [];
  for (let back = 0; back < MONTHS_BACK; back++) {
    const month = shiftMonth(currentMonth, -back);
    const year = Number(month.slice(0, 4));
    const monthIndex = Number(month.slice(5, 7)) - 1;
    const lastDay = back === 0 ? todayDay : 28;
    const count = 12 + Math.floor(random() * 9);

    for (let i = 0; i < count; i++) {
      const merchant = pick(MERCHANTS);
      const day = 1 + Math.floor(random() * lastDay);
      const hour = 8 + Math.floor(random() * 14);
      const minute = Math.floor(random() * 60);
      const date = new Date(
        Date.UTC(year, monthIndex, day, hour + SAO_PAULO_UTC_OFFSET_HOURS, minute),
      );
      if (date > now) continue;
      const span = merchant.maxCents - merchant.minCents;
      expenses.push({
        date: date.toISOString(),
        month: monthKeyOf(date),
        merchant: merchant.name,
        amountCents: merchant.minCents + Math.floor((random() * span) / 10) * 10,
        category: merchant.category,
        card: CARD,
      });
    }
  }

  return expenses
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e, index) => ({ ...e, id: `fx-${index + 1}` }));
}
