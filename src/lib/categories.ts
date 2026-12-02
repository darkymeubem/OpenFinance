const COLORS: Record<string, string> = {
  alimentacao: "var(--cat-alimentacao)",
  mercado: "var(--cat-mercado)",
  transporte: "var(--cat-transporte)",
  saude: "var(--cat-saude)",
};

const normalize = (name: string) =>
  name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/** Cor da categoria; categorias desconhecidas (inclusive "Outros") ficam neutras. */
export const categoryColor = (name: string): string =>
  COLORS[normalize(name)] ?? "var(--cat-outros)";
