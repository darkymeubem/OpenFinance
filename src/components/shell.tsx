import Link from "next/link";
import type { MonthKey } from "@/domain/expense";
import { withMonth } from "@/lib/month-selection";
import { Icon, type IconName } from "./icons";

interface ShellProps {
  title: string;
  active: "resumo" | "historico" | "economia" | "planejar";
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
  { id: "planejar", label: "Planejar", path: "/planejar", icon: "calendar" },
];

export function Shell({
  title,
  active,
  month,
  currentMonth,
  demo,
  children,
}: ShellProps) {
  const items = TABS.map((tab) => ({
    ...tab,
    href: withMonth(tab.path, month, currentMonth),
    isActive: tab.id === active,
  }));

  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col bg-[#0d0d0f] px-4 py-6 text-[#f5f5f5] lg:flex">
        <p className="flex items-center gap-2.5 px-3 text-lg font-medium tracking-tight">
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-[#ff8a3d] text-[#0d0d0f]"
          >
            <Icon name="coin" className="size-[18px]" />
          </span>
          OpenFinance
        </p>
        <nav aria-label="Principal" className="mt-10">
          <p className="px-3 text-[11px] font-medium tracking-widest text-[#8e8e93]">
            Menu
          </p>
          <ul className="mt-3 flex flex-col gap-1">
            {items.map((tab) => (
              <li key={tab.id}>
                <Link
                  href={tab.href}
                  aria-current={tab.isActive ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium ${
                    tab.isActive
                      ? "bg-white/10 text-white"
                      : "text-[#a1a1a6] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon
                    name={tab.icon}
                    className={`size-[18px] ${tab.isActive ? "text-[#ff8a3d]" : ""}`}
                  />
                  <span>{tab.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {demo && (
          <p className="mt-auto flex items-center gap-1.5 px-3 text-xs text-[#8e8e93]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a3d]" />
            Dados fictícios
          </p>
        )}
      </aside>

      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col md:max-w-3xl lg:max-w-6xl lg:px-10">
        <header className="flex items-end justify-between gap-3 px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-3 lg:px-0 lg:pt-10 lg:pb-6">
          <h1 className="text-[32px] leading-none font-medium tracking-tight lg:text-4xl">
            {title}
          </h1>
          {demo && (
            <span className="flex items-center gap-1.5 pb-1 text-xs text-muted lg:hidden">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
              Dados fictícios
            </span>
          )}
        </header>

        <main className="flex flex-1 flex-col gap-4 px-4 pb-32 md:px-6 lg:gap-6 lg:px-0 lg:pb-12">
          {children}
        </main>
      </div>

      <nav
        aria-label="Principal"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 lg:hidden"
      >
        <ul className="flex gap-1 rounded-full border border-line bg-surface/80 p-1.5 backdrop-blur-xl">
          {items.map((tab) => (
            <li key={tab.id}>
              <Link
                href={tab.href}
                aria-current={tab.isActive ? "page" : undefined}
                className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ${
                  tab.isActive ? "bg-ink text-bg" : "text-muted"
                }`}
              >
                <Icon name={tab.icon} className="size-[18px]" />
                <span className={tab.isActive ? "" : "sr-only sm:not-sr-only"}>
                  {tab.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
