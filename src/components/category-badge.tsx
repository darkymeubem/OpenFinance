import { categoryColor, categoryIcon } from "@/lib/categories";
import { Icon } from "./icons";

/** Ícone da categoria num círculo com a cor da categoria em tom suave. */
export function CategoryBadge({ category }: { category: string }) {
  const color = categoryColor(category);
  return (
    <span
      aria-hidden="true"
      className="grid size-10 shrink-0 place-items-center rounded-full"
      style={{ color, background: `color-mix(in srgb, ${color} 16%, transparent)` }}
    >
      <Icon name={categoryIcon(category)} className="size-[18px]" />
    </span>
  );
}
