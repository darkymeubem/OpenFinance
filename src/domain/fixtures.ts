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
  { name: "Padaria Estrela", category: "Alimentação", minCents: 480, maxCents: 1800 },
  {
    name: "Restaurante Sabor Caseiro",
    category: "Alimentação",
    minCents: 1400,
    maxCents: 3920,
  },
  { name: "Burger Quintal", category: "Alimentação", minCents: 1120, maxCents: 2880 },
  { name: "Mercado Bom Preço", category: "Mercado", minCents: 2400, maxCents: 12800 },
  { name: "Atacadão Central", category: "Mercado", minCents: 6000, maxCents: 19200 },
  { name: "Corrida Ligeirinho", category: "Transporte", minCents: 360, maxCents: 1520 },
  { name: "Posto Boa Viagem", category: "Transporte", minCents: 3600, maxCents: 8800 },
  { name: "Farmácia Vida", category: "Saúde", minCents: 880, maxCents: 5600 },
  { name: "Livraria Folha Solta", category: "Outros", minCents: 1400, maxCents: 4800 },
  { name: "Cinema Tela Grande", category: "Outros", minCents: 1120, maxCents: 2800 },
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
    const fullMonthCount = 12 + Math.floor(random() * 9);
    // No mês corrente só entram as compras proporcionais aos dias que já passaram.
    const count =
      back === 0
        ? Math.max(3, Math.round((fullMonthCount * lastDay) / 28))
        : fullMonthCount;

    for (let i = 0; i < count; i++) {
      const merchant = pick(MERCHANTS);
      const day = 1 + Math.floor(random() * lastDay);
      const hour = 8 + Math.floor(random() * 14);
      const minute = Math.floor(random() * 60);
      const date = new Date(
        Date.UTC(year, monthIndex, day, hour + SAO_PAULO_UTC_OFFSET_HOURS, minute),
      );
      // Compra "de hoje" que cairia no futuro: recua para um instante já decorrido.
      const when = date > now ? new Date(now.getTime() - (minute + 1) * 60_000) : date;
      const span = merchant.maxCents - merchant.minCents;
      expenses.push({
        date: when.toISOString(),
        month: monthKeyOf(when),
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
