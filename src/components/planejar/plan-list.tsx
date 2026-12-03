import type { MonthKey } from "@/domain/expense";
import type { Plan, PlanStatus } from "@/domain/plans";
import { changePlanStatus, deletePlan } from "@/app/planejar/actions";
import { CategoryBadge } from "@/components/category-badge";
import { formatBRL, formatDayShort } from "@/lib/format";

const STATUS_LABEL: Record<PlanStatus, string> = {
  planejado: "Planejado",
  pago: "Pago",
  cancelado: "Cancelado",
};

const buttonClass =
  "min-h-11 rounded-full bg-track px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none";

function StatusButton({
  plan,
  month,
  status,
  label,
}: {
  plan: Plan;
  month: MonthKey;
  status: PlanStatus;
  label: string;
}) {
  return (
    <form action={changePlanStatus}>
      <input type="hidden" name="id" value={plan.id} />
      <input type="hidden" name="mes" value={month} />
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        aria-label={`${label}: ${plan.name}`}
        className={`${buttonClass} text-ink`}
      >
        {label}
      </button>
    </form>
  );
}

export function PlanList({ plans, month }: { plans: readonly Plan[]; month: MonthKey }) {
  return (
    <section aria-labelledby="plans-heading" className="card p-6">
      <h2 id="plans-heading" className="text-base font-semibold">
        Gastos planejados
      </h2>
      {plans.length === 0 ? (
        <p className="mt-3 text-sm text-muted" data-testid="plans-empty">
          Nada planejado para este mês. Adicione o primeiro ao lado.
        </p>
      ) : (
        <ul className="mt-3">
          {plans.map((plan) => {
            const inactive = plan.status !== "planejado";
            return (
              <li
                key={plan.id}
                data-testid="plan-row"
                className="flex flex-col gap-3 border-b border-line py-4 last:border-b-0"
              >
                <div
                  className={`flex items-center gap-3 ${inactive ? "opacity-60" : ""}`}
                >
                  <CategoryBadge category={plan.category} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p
                        className={`truncate text-[15px] font-medium ${
                          plan.status === "cancelado" ? "line-through" : ""
                        }`}
                      >
                        {plan.name}
                      </p>
                      <p className="tabular shrink-0 text-[15px] font-medium">
                        {formatBRL(plan.amountCents)}
                      </p>
                    </div>
                    <p className="text-xs text-muted">
                      {formatDayShort(plan.date)} · {plan.category} ·{" "}
                      {STATUS_LABEL[plan.status]}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {plan.status === "planejado" ? (
                    <>
                      <StatusButton
                        plan={plan}
                        month={month}
                        status="pago"
                        label="Marcar pago"
                      />
                      <StatusButton
                        plan={plan}
                        month={month}
                        status="cancelado"
                        label="Cancelar"
                      />
                    </>
                  ) : (
                    <StatusButton
                      plan={plan}
                      month={month}
                      status="planejado"
                      label="Reativar"
                    />
                  )}
                  <form action={deletePlan}>
                    <input type="hidden" name="id" value={plan.id} />
                    <input type="hidden" name="mes" value={month} />
                    <button
                      type="submit"
                      aria-label={`Apagar: ${plan.name}`}
                      className={`${buttonClass} text-muted`}
                    >
                      Apagar
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
