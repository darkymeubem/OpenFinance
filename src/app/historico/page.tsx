import { sumCents } from "@/domain/aggregations";
import {
  ALL_MONTHS,
  PAGE_SIZE,
  filterExpenses,
  paginate,
  parseHistoryParams,
  sortExpenses,
  type HistoryParams,
} from "@/domain/history";
import { HistoryFilters } from "@/components/history/history-filters";
import {
  HistoryEmpty,
  HistoryList,
  HistoryPagination,
  HistorySummary,
} from "@/components/history/history-results";
import { Shell } from "@/components/shell";
import { loadMonthView } from "@/lib/load-month-view";
import { buildHref, type RawQuery } from "@/lib/query";

export const dynamic = "force-dynamic";

const PATH = "/historico";

function hrefFor(params: HistoryParams, page: number): string {
  return buildHref(PATH, {
    mes: params.month === ALL_MONTHS ? ALL_MONTHS : params.month,
    categoria: params.category,
    q: params.query,
    ordem: params.order === "recentes" ? undefined : params.order,
    pagina: page > 1 ? String(page) : undefined,
  });
}

export default async function HistoricoPage({
  searchParams,
}: {
  searchParams: Promise<RawQuery>;
}) {
  const raw = await searchParams;
  const view = await loadMonthView(undefined);
  const { expenses, months, currentMonth, demo } = view;

  const categories = [...new Set(expenses.map((e) => e.category))].sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
  const params = parseHistoryParams(raw, { months, categories, currentMonth });

  const filtered = filterExpenses(expenses, {
    month: params.month,
    category: params.category,
    query: params.query,
  });
  const sorted = sortExpenses(filtered, params.order);
  const page = paginate(sorted, params.page, PAGE_SIZE);

  return (
    <Shell
      title="Histórico"
      active="historico"
      month={params.month === ALL_MONTHS ? currentMonth : params.month}
      currentMonth={currentMonth}
      demo={demo}
    >
      <HistoryFilters months={months} categories={categories} params={params} />
      <HistorySummary count={page.total} totalCents={sumCents(filtered)} />
      {page.total === 0 ? (
        <HistoryEmpty />
      ) : (
        <>
          <HistoryList expenses={page.items} />
          <HistoryPagination
            page={page.page}
            pageCount={page.pageCount}
            previousHref={hrefFor(params, page.page - 1)}
            nextHref={hrefFor(params, page.page + 1)}
          />
        </>
      )}
    </Shell>
  );
}
