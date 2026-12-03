import type { Expense, MonthKey } from "@/domain/expense";
import { monthKpis } from "@/domain/kpis";
import { formatBRL } from "@/lib/format";
import { Icon, type IconName } from "./icons";

interface KpiProps {
  label: string;
  value: string;
  hint?: string;
  icon: IconName;
}

function Kpi({ label, value, hint, icon }: KpiProps) {
  return (
    <div className="card flex min-w-0 flex-col gap-3 p-4 lg:p-5">
      <span
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-full bg-track text-accent"
      >
        <Icon name={icon} className="size-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="tabular mt-1 truncate text-xl font-medium tracking-tight lg:text-2xl">
          {value}
        </p>
        {hint !== undefined && (
          <p className="mt-0.5 truncate text-xs text-muted">{hint}</p>
        )}
      </div>
    </div>
  );
}

export function KpiCards({
  expenses,
  month,
  now = new Date(),
}: {
  expenses: readonly Expense[];
  month: MonthKey;
  /** Instante de referência; a página passa o seu para todos os blocos usarem o mesmo dia. */
  now?: Date;
}) {
  const k = monthKpis(expenses, month, now);
  return (
    <section
      aria-label="Indicadores do mês"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <Kpi label="Média por dia" value={formatBRL(k.averagePerDayCents)} icon="chart" />
      <Kpi label="Ticket médio" value={formatBRL(k.averageTicketCents)} icon="tag" />
      <Kpi
        label="Maior compra"
        value={k.largest ? formatBRL(k.largest.amountCents) : "—"}
        hint={k.largest?.merchant ?? "Sem compras"}
        icon="arrow-up"
      />
      <Kpi label="Compras" value={String(k.purchaseCount)} icon="list" />
    </section>
  );
}
