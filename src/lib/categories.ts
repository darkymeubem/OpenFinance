import type { IconName } from "@/components/icons";

interface CategoryStyle {
  color: string;
  icon: IconName;
}

const STYLES: Record<string, CategoryStyle> = {
  alimentacao: { color: "var(--cat-alimentacao)", icon: "coffee" },
  mercado: { color: "var(--cat-mercado)", icon: "cart" },
  transporte: { color: "var(--cat-transporte)", icon: "car" },
  saude: { color: "var(--cat-saude)", icon: "heart" },
};

const FALLBACK: CategoryStyle = { color: "var(--cat-outros)", icon: "tag" };

const normalize = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

const styleOf = (name: string): CategoryStyle => STYLES[normalize(name)] ?? FALLBACK;

/** Cor da categoria; categorias desconhecidas (inclusive "Outros") ficam neutras. */
export const categoryColor = (name: string): string => styleOf(name).color;

export const categoryIcon = (name: string): IconName => styleOf(name).icon;
