import type { MonthKey } from "@/domain/expense";
import { PLAN_CATEGORIES, MAX_NAME_LENGTH } from "@/domain/plans";
import { createPlan } from "@/app/planejar/actions";
import { Icon } from "@/components/icons";

const fieldClass =
  "min-h-11 w-full rounded-full bg-track px-4 text-base text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent";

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

interface PlanFormProps {
  month: MonthKey;
  /** Data sugerida: o primeiro dia do mês exibido (ou hoje, se for o atual). */
  defaultDate: string;
  error?: string;
}

/** Formulário simples: funciona sem JavaScript, via server action. */
export function PlanForm({ month, defaultDate, error }: PlanFormProps) {
  return (
    <form
      action={createPlan}
      aria-label="Novo gasto planejado"
      className="card flex flex-col gap-3 p-6"
    >
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Icon name="plus" className="size-5 text-muted" />
        Novo gasto
      </h2>
      <input type="hidden" name="mes" value={month} />
      <Field id="plano-nome" label="O que vai ser?">
        <input
          id="plano-nome"
          name="nome"
          required
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          placeholder="Ex.: aliança, jantar"
          className={fieldClass}
        />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field id="plano-valor" label="Valor estimado (R$)">
          <input
            id="plano-valor"
            name="valor"
            required
            inputMode="decimal"
            autoComplete="off"
            placeholder="400,00"
            className={fieldClass}
          />
        </Field>
        <Field id="plano-data" label="Data prevista">
          <input
            id="plano-data"
            name="data"
            type="date"
            required
            defaultValue={defaultDate}
            className={fieldClass}
          />
        </Field>
      </div>
      <Field id="plano-categoria" label="Categoria">
        <select
          id="plano-categoria"
          name="categoria"
          defaultValue="Presentes"
          className={fieldClass}
        >
          {PLAN_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
      {error && (
        <p role="alert" className="px-1 text-sm" style={{ color: "var(--cat-saude)" }}>
          {error}
        </p>
      )}
      <button
        type="submit"
        className="mt-1 min-h-11 rounded-full bg-ink px-6 text-sm font-medium text-bg focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Adicionar
      </button>
    </form>
  );
}
