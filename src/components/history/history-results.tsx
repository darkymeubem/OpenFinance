import Link from "next/link";
import type { Expense } from "@/domain/expense";
import { TIME_ZONE } from "@/domain/months";
import { formatBRL } from "@/lib/format";
import { CategoryBadge } from "../category-badge";
import { Icon } from "../icons";

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

const shortDateTime = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

const formatDateTime = (iso: string) => dateTime.format(new Date(iso)).replace(/\./g, "");
const formatShort = (iso: string) =>
  shortDateTime.format(new Date(iso)).replace(/\./g, "");

export function HistorySummary({
  count,
  totalCents,
}: {
  count: number;
  totalCents: number;
}) {
  return (
    <p
      data-testid="history-summary"
      aria-live="polite"
      className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3"
    >
      <span className="text-sm text-muted">
        {count} {count === 1 ? "compra" : "compras"}
      </span>
      <span
        className="tabular text-2xl font-medium tracking-tight"
        data-testid="history-total"
      >
        {formatBRL(totalCents)}
      </span>
    </p>
  );
}

export function HistoryEmpty() {
  return (
    <div className="card flex flex-col items-start gap-4 p-6">
      <p className="text-[15px]">
        Nenhuma compra encontrada com estes filtros. Tente outro período, categoria ou
        termo de busca.
      </p>
      <a
        href="/historico"
        className="flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-medium text-bg focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Limpar filtros
      </a>
    </div>
  );
}

/** Celular: linhas compactas; desktop: tabela semântica. */
export function HistoryList({ expenses }: { expenses: readonly Expense[] }) {
  return (
    <>
      <ul aria-label="Compras" className="card overflow-hidden px-2 lg:hidden">
        {expenses.map((e) => (
          <li
            key={e.id}
            data-testid="history-row"
            className="flex min-h-[68px] items-center gap-3 border-b border-line px-3 py-3 last:border-b-0"
          >
            <CategoryBadge category={e.category} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium">{e.merchant}</p>
              <p className="truncate text-xs text-muted">
                {e.category} · {formatShort(e.date)}
                {e.card ? ` · ${e.card}` : ""}
              </p>
            </div>
            <p className="tabular shrink-0 text-[15px] font-medium">
              {formatBRL(e.amountCents)}
            </p>
          </li>
        ))}
      </ul>

      <div className="card hidden overflow-hidden px-4 py-2 lg:block">
        <table className="w-full border-collapse text-left text-[15px]">
          <caption className="sr-only">Histórico de compras</caption>
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th scope="col" className="px-3 py-3 font-normal">
                Estabelecimento
              </th>
              <th scope="col" className="px-3 py-3 font-normal">
                Categoria
              </th>
              <th scope="col" className="px-3 py-3 font-normal">
                Cartão
              </th>
              <th scope="col" className="px-3 py-3 font-normal">
                Data e hora
              </th>
              <th scope="col" className="px-3 py-3 text-right font-normal">
                Valor
              </th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr
                key={e.id}
                data-testid="history-row"
                className="border-b border-line last:border-b-0"
              >
                <th scope="row" className="px-3 py-3 font-medium">
                  <span className="flex items-center gap-3">
                    <CategoryBadge category={e.category} />
                    <span className="min-w-0 max-w-[18rem] truncate xl:max-w-[26rem]">
                      {e.merchant}
                    </span>
                  </span>
                </th>
                <td className="px-3 py-3 text-muted">{e.category}</td>
                <td className="px-3 py-3 text-muted">{e.card || "—"}</td>
                <td className="tabular px-3 py-3 whitespace-nowrap text-muted">
                  {formatDateTime(e.date)}
                </td>
                <td className="tabular px-3 py-3 text-right font-medium whitespace-nowrap">
                  {formatBRL(e.amountCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

interface PaginationProps {
  page: number;
  pageCount: number;
  previousHref: string;
  nextHref: string;
}

export function HistoryPagination({
  page,
  pageCount,
  previousHref,
  nextHref,
}: PaginationProps) {
  const base =
    "flex min-h-11 items-center gap-1 rounded-full px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none";
  const disabled = `${base} text-muted opacity-40`;
  return (
    <nav aria-label="Paginação" className="flex items-center justify-between gap-3 px-1">
      {page > 1 ? (
        <Link href={previousHref} scroll={false} className={`${base} bg-track`}>
          <Icon name="chevron-left" className="size-4" />
          Anterior
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>
          <Icon name="chevron-left" className="size-4" />
          Anterior
        </span>
      )}
      <p className="tabular text-sm text-muted">
        Página {page} de {pageCount}
      </p>
      {page < pageCount ? (
        <Link href={nextHref} scroll={false} className={`${base} bg-track`}>
          Próxima
          <Icon name="chevron-right" className="size-4" />
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>
          Próxima
          <Icon name="chevron-right" className="size-4" />
        </span>
      )}
    </nav>
  );
}
