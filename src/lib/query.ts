/** Parâmetros de busca como o Next.js entrega em `searchParams`. */
export type RawQuery = Record<string, string | string[] | undefined>;

/** Parâmetros já achatados (um valor por chave). */
export type Query = Record<string, string | undefined>;

export const firstParam = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/** Achata `searchParams`, ficando com o primeiro valor de cada chave. */
export function flattenQuery(raw: RawQuery): Query {
  const flat: Query = {};
  for (const [key, value] of Object.entries(raw)) flat[key] = firstParam(value);
  return flat;
}

/**
 * Monta um href para `path` com os parâmetros dados, omitindo os vazios.
 * Para trocar só um parâmetro mantendo os outros: `buildHref(path, { ...query, vista: "bolhas" })`.
 * Para voltar ao padrão, passe `undefined` no parâmetro.
 */
export function buildHref(path: string, params: Query): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, value);
  }
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}
