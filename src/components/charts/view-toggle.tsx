import Link from "next/link";

export interface ToggleOption {
  label: string;
  href: string;
  active: boolean;
}

/** Alternância entre modos por link (sem JS): segmentos com alvo de toque ≥ 44px. */
export function ViewToggle({
  label,
  options,
}: {
  label: string;
  options: readonly ToggleOption[];
}) {
  return (
    <nav aria-label={label} className="-my-1.5 flex shrink-0 rounded-full bg-track p-0.5">
      {options.map((o) => (
        <Link
          key={o.label}
          href={o.href}
          scroll={false}
          aria-current={o.active ? "true" : undefined}
          className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3.5 text-xs ${
            o.active ? "bg-surface font-medium text-ink shadow-sm" : "text-muted"
          }`}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
