import Link from "next/link";
import type { MonthKey } from "@/domain/expense";
import { withMonth } from "@/lib/month-selection";

interface ShellProps {
  title: string;
  active: "resumo" | "compras";
  month: MonthKey;
  currentMonth: MonthKey;
  demo: boolean;
  children: React.ReactNode;
}

const TABS = [
  { id: "resumo", label: "Resumo", path: "/" },
  { id: "compras", label: "Compras", path: "/compras" },
] as const;

export function Shell({
  title,
  active,
  month,
  currentMonth,
  demo,
  children,
}: ShellProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col">
      <header className="flex items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {demo && (
          <span className="rounded-full bg-warn-soft px-3 py-1 text-xs font-medium text-warn">
            Dados fictícios
          </span>
        )}
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-28">{children}</main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 backdrop-blur"
      >
        <ul className="mx-auto flex max-w-xl pb-[env(safe-area-inset-bottom)]">
          {TABS.map((tab) => (
            <li key={tab.id} className="flex-1">
              <Link
                href={withMonth(tab.path, month, currentMonth)}
                aria-current={tab.id === active ? "page" : undefined}
                className={`flex min-h-14 items-center justify-center text-sm font-medium ${
                  tab.id === active ? "text-accent" : "text-muted"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
