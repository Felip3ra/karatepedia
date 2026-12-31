import { CitationResolver } from "@/application/citations";
import type {
  GlossaryRepository,
  KataRepository,
  ListRepository,
  MasterRepository,
  SourceRepository,
  StyleRepository,
  TechniqueRepository,
} from "@/application/ports/repositories";
import { content } from "./content";

/** Repositórios em memória sobre o conteúdo versionado: os casos de uso não sabem que não há banco. */
const list = <T>(rows: readonly T[]): ListRepository<T> => ({ list: async () => rows });
const bySlug = <T extends { slug: string }>(rows: readonly T[]) => ({
  list: async () => rows,
  findBySlug: async (slug: string) => rows.find((r) => r.slug === slug) ?? null,
});

export const katas: KataRepository = bySlug(content.katas);
export const techniques: TechniqueRepository = bySlug(content.techniques);
export const styles: StyleRepository = bySlug(content.styles);
export const masters: MasterRepository = bySlug(content.masters);
export const sources: SourceRepository = {
  list: async () => content.sources,
  findByIds: async (ids) => content.sources.filter((s) => ids.includes(s.id)),
};
export const glossary: GlossaryRepository = {
  list: async (categories) => content.glossary.filter((t) => !categories || categories.includes(t.category)),
};
export const history = list(content.history);
export const precepts = list(content.precepts);
export const philosophyTopics = list(content.philosophyTopics);
export const bunkai = list(content.bunkai);
export const grading = list(content.grading);
export const kihon = list(content.kihon);
export const kumiteForms = list(content.kumiteForms);
export const kumiteRequirements = list(content.kumiteRequirements);
export const rules = list(content.rules);
export const kataLists = list(content.kataLists);
export const comparisons = list(content.comparisons);
export const citations = new CitationResolver(sources);
