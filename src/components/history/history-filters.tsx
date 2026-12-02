import type { MonthKey } from "@/domain/expense";
import { ALL_MONTHS, type HistoryParams, type SortOrder } from "@/domain/history";
import { formatMonthLong } from "@/lib/format";
import { Icon } from "../icons";

const ORDER_LABELS: Record<SortOrder, string> = {
  recentes: "Mais recentes",
  antigas: "Mais antigas",
  maior: "Maior valor",
  menor: "Menor valor",
};

const fieldClass =
  "min-h-11 w-full rounded-full bg-track px-4 text-[15px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent";

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="px-1 text-xs text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

interface HistoryFiltersProps {
  months: readonly MonthKey[];
  categories: readonly string[];
  params: HistoryParams;
}

/** Filtros por GET: funcionam sem JavaScript e deixam tudo na URL. */
export function HistoryFilters({ months, categories, params }: HistoryFiltersProps) {
  return (
    <form
      method="get"
      action="/historico"
      aria-label="Filtros do histórico"
      className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_1fr_auto] lg:items-end"
    >
      <Field id="filtro-mes" label="Período">
        <select
          id="filtro-mes"
          name="mes"
          defaultValue={params.month}
          className={fieldClass}
        >
          <option value={ALL_MONTHS}>Todo o período</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {formatMonthLong(m)}
            </option>
          ))}
        </select>
      </Field>
      <Field id="filtro-categoria" label="Categoria">
        <select
          id="filtro-categoria"
          name="categoria"
          defaultValue={params.category ?? ""}
          className={fieldClass}
        >
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
      <Field id="filtro-busca" label="Buscar estabelecimento">
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
          />
          <input
            id="filtro-busca"
            name="q"
            type="search"
            defaultValue={params.query}
            maxLength={80}
            autoComplete="off"
            placeholder="Ex.: padaria"
            className={`${fieldClass} pl-10`}
          />
        </div>
      </Field>
      <Field id="filtro-ordem" label="Ordenar por">
        <select
          id="filtro-ordem"
          name="ordem"
          defaultValue={params.order}
          className={fieldClass}
        >
          {(Object.keys(ORDER_LABELS) as SortOrder[]).map((o) => (
            <option key={o} value={o}>
              {ORDER_LABELS[o]}
            </option>
          ))}
        </select>
      </Field>
      <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-1">
        <button
          type="submit"
          className="min-h-11 flex-1 rounded-full bg-ink px-6 text-sm font-medium text-bg focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:outline-none lg:flex-none"
        >
          Filtrar
        </button>
        <a
          href="/historico"
          className="flex min-h-11 items-center rounded-full px-4 text-sm text-muted underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Limpar
        </a>
      </div>
    </form>
  );
}
