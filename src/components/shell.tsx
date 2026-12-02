import Link from "next/link";
import type { MonthKey } from "@/domain/expense";
import { withMonth } from "@/lib/month-selection";
import { Icon, type IconName } from "./icons";

interface ShellProps {
  title: string;
  active: "resumo" | "historico" | "economia";
  month: MonthKey;
  currentMonth: MonthKey;
  demo: boolean;
  children: React.ReactNode;
}

const TABS: readonly {
  id: ShellProps["active"];
  label: string;
  path: string;
  icon: IconName;
}[] = [
  { id: "resumo", label: "Resumo", path: "/", icon: "chart" },
  { id: "historico", label: "Histórico", path: "/historico", icon: "clock" },
  { id: "economia", label: "Economia", path: "/economia", icon: "coin" },
];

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
      <header className="flex items-end justify-between gap-3 px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-3">
        <h1 className="text-[32px] leading-none font-medium tracking-tight">{title}</h1>
        {demo && (
          <span className="flex items-center gap-1.5 pb-1 text-xs text-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            Dados fictícios
          </span>
        )}
      </header>

      <main className="flex flex-1 flex-col gap-4 px-4 pb-32">{children}</main>

      <nav
        aria-label="Principal"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2"
      >
        <ul className="flex gap-1 rounded-full border border-line bg-surface/80 p-1.5 backdrop-blur-xl">
          {TABS.map((tab) => {
            const isActive = tab.id === active;
            return (
              <li key={tab.id}>
                <Link
                  href={withMonth(tab.path, month, currentMonth)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium ${
                    isActive ? "bg-ink text-bg" : "text-muted"
                  }`}
                >
                  <Icon name={tab.icon} className="size-[18px]" />
                  <span>{tab.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
