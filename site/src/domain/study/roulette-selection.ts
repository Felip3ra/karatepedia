import { fail, ok, type Result } from "../shared/result";

/** Uma kata que a pessoa digitou (de outro estilo, do dojo, uma variação). Fica só no navegador dela. */
export interface CustomKata {
  readonly id: string;
  readonly name: string;
}

/** O que entra na roleta: katas do site (por slug) e katas próprias. */
export interface RouletteSelection {
  readonly selected: readonly string[];
  readonly custom: readonly CustomKata[];
}

export const MAX_CUSTOM_KATAS = 50;
export const MAX_CUSTOM_NAME = 40;
export const CUSTOM_PREFIX = "custom:";

export const SELECTION_ERRORS = {
  nameRequired: "Digite o nome da kata.",
  nameTooLong: `Use até ${MAX_CUSTOM_NAME} caracteres.`,
  duplicate: "Esta kata já está na lista.",
  tooMany: `A lista aceita até ${MAX_CUSTOM_KATAS} katas próprias.`,
} as const;

export const customSlug = (id: string) => `${CUSTOM_PREFIX}${id}`;
export const isCustomSlug = (slug: string) => slug.startsWith(CUSTOM_PREFIX);

const sameName = (a: string, b: string) =>
  a.localeCompare(b, "pt-BR", { sensitivity: "base", ignorePunctuation: true }) === 0;

/**
 * Adiciona uma kata própria, já marcada para a roleta.
 * Recusa nome repetido (inclusive o de uma kata do site), ignorando maiúsculas, acentos e hífens.
 */
export function addCustomKata(
  selection: RouletteSelection,
  input: { id: string; name: string },
  siteNames: readonly string[],
): Result<RouletteSelection> {
  const name = input.name.trim().replace(/\s+/g, " ");
  if (!name) return fail(SELECTION_ERRORS.nameRequired);
  if (name.length > MAX_CUSTOM_NAME) return fail(SELECTION_ERRORS.nameTooLong);
  if (selection.custom.length >= MAX_CUSTOM_KATAS) return fail(SELECTION_ERRORS.tooMany);
  if ([...siteNames, ...selection.custom.map((c) => c.name)].some((n) => sameName(n, name)))
    return fail(SELECTION_ERRORS.duplicate);
  return ok({
    selected: [...selection.selected, customSlug(input.id)],
    custom: [...selection.custom, { id: input.id, name }],
  });
}

export function removeCustomKata(selection: RouletteSelection, id: string): RouletteSelection {
  return {
    selected: selection.selected.filter((s) => s !== customSlug(id)),
    custom: selection.custom.filter((c) => c.id !== id),
  };
}

/** Marca ou desmarca várias de uma vez (um grupo, um estilo, todas). */
export function setSelected(selection: RouletteSelection, slugs: readonly string[], on: boolean): RouletteSelection {
  const remove = new Set(slugs);
  const kept = selection.selected.filter((s) => !remove.has(s));
  return { ...selection, selected: on ? [...kept, ...slugs] : kept };
}

/** Quantas de uma lista estão marcadas: para o estado "todas / algumas / nenhuma" dos grupos. */
export function coverage(selection: RouletteSelection, slugs: readonly string[]): "all" | "some" | "none" {
  const marked = new Set(selection.selected);
  const count = slugs.filter((s) => marked.has(s)).length;
  return count === 0 ? "none" : count === slugs.length ? "all" : "some";
}

/**
 * Lê a seleção salva no navegador sem confiar nela: descarta slugs que não existem mais,
 * katas próprias malformadas e repetições.
 */
export function sanitizeSelection(raw: unknown, siteSlugs: ReadonlySet<string>, fallback: RouletteSelection): RouletteSelection {
  if (!raw || typeof raw !== "object") return fallback;
  const { selected, custom } = raw as { selected?: unknown; custom?: unknown };
  if (!Array.isArray(selected) || !Array.isArray(custom)) return fallback;
  const customs = custom
    .filter(
      (c): c is CustomKata =>
        !!c && typeof c.id === "string" && typeof c.name === "string" && !!c.name.trim() && c.name.length <= MAX_CUSTOM_NAME,
    )
    .filter((c, i, all) => all.findIndex((o) => o.id === c.id) === i)
    .slice(0, MAX_CUSTOM_KATAS)
    .map((c) => ({ id: c.id, name: c.name.trim() }));
  const customSlugs = new Set(customs.map((c) => customSlug(c.id)));
  const valid = selected.filter((s): s is string => typeof s === "string" && (siteSlugs.has(s) || customSlugs.has(s)));
  return { selected: [...new Set(valid)], custom: customs };
}

/** As katas da roleta, na ordem da lista do site e depois as próprias, na ordem em que foram criadas. */
export function poolFrom<K extends { readonly slug: string }>(
  siteKatas: readonly K[],
  selection: RouletteSelection,
  toCustom: (kata: CustomKata) => K,
): K[] {
  const marked = new Set(selection.selected);
  return [
    ...siteKatas.filter((k) => marked.has(k.slug)),
    ...selection.custom.filter((c) => marked.has(customSlug(c.id))).map(toCustom),
  ];
}
