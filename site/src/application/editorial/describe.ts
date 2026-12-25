import type { ContentType } from "@/domain/editorial/editorial";
import type { JapaneseTerm } from "@/domain/shared/values";
import type { ContentRow } from "../ports/editorial";

/** Título e página pública de qualquer conteúdo, para as listas da revisão e o histórico. */
export interface ContentLabel {
  readonly title: string;
  readonly slug: string | null;
  readonly url: string;
}

const str = (row: ContentRow, key: string) => String(row[key] ?? "");
const term = (row: ContentRow, key: string) => (row[key] as JapaneseTerm | undefined)?.romaji ?? "";
const slugOf = (row: ContentRow) => (typeof row.slug === "string" ? row.slug : null);

const describers: Record<ContentType, (row: ContentRow) => Omit<ContentLabel, "slug">> = {
  kata: (r) => ({ title: term(r, "name"), url: `/katas/${str(r, "slug")}` }),
  technique: (r) => ({ title: term(r, "name"), url: `/tecnicas/${str(r, "slug")}` }),
  bunkai: (r) => ({ title: `Bunkai: ${str(r, "title")}`, url: r.kataSlug ? `/katas/${str(r, "kataSlug")}#${str(r, "slug")}` : `/bunkai#${str(r, "slug")}` }),
  kihon: (r) => ({ title: str(r, "title"), url: `/kihon#${str(r, "slug")}` }),
  master: (r) => ({ title: term(r, "name"), url: `/mestres/${str(r, "slug")}` }),
  style: (r) => ({ title: term(r, "name"), url: `/estilos/${str(r, "slug")}` }),
  history: (r) => ({ title: `${str(r, "year")} · ${str(r, "title")}`, url: `/historia#evento-${r.id}` }),
  precept: (r) => ({ title: `${str(r, "number")}. ${str(r, "translation")}`, url: "/filosofia" }),
  philosophyTopic: (r) => ({ title: term(r, "term"), url: `/filosofia#${str(r, "slug")}` }),
  grading: (r) => ({ title: `${str(r, "organization")} · ${str(r, "rank")}`, url: "/graduacao" }),
  glossary: (r) => ({ title: term(r, "term"), url: `/glossario#${str(r, "slug")}` }),
  competition: (r) => ({ title: str(r, "title"), url: `/regras#${str(r, "slug")}` }),
  comparison: (r) => ({ title: `WKF × JKA: ${str(r, "aspect")}`, url: "/regras#comparacao" }),
  kumite: (r) => ({ title: term(r, "name"), url: `/kumite#${str(r, "slug")}` }),
  kumiteRequirement: (r) => ({ title: `Exame: ${str(r, "level")}`, url: "/kumite#exames" }),
};

export function describeContent(type: ContentType, row: ContentRow): ContentLabel {
  return { ...describers[type](row), slug: slugOf(row) };
}
