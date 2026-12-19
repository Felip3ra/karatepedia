import { GLOSSARY_CATEGORIES, ownPage, type GlossaryCategory, type GlossaryTerm } from "@/domain/glossary/glossary-term";
import { weakestStatus, type ReviewStatus } from "@/domain/shared/review-status";
import type { CitationResolver, CitationView } from "../citations";
import type { GlossaryRepository } from "../ports/repositories";

export interface GlossaryCategoryView {
  readonly category: GlossaryCategory;
  readonly terms: readonly GlossaryTerm[];
}

export interface GlossaryView {
  readonly categories: readonly GlossaryCategoryView[];
  readonly citations: readonly CitationView[];
  readonly reviewStatus: ReviewStatus;
}

/** O glossário geral: as categorias que não têm página própria (armas naturais e kyūsho ficam fora). */
export class GetGlossary {
  constructor(
    private readonly glossary: GlossaryRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<GlossaryView> {
    const categories = GLOSSARY_CATEGORIES.filter((c) => ownPage(c) === null);
    const terms = await this.glossary.list(categories);

    return {
      categories: categories
        .map((category) => ({
          category,
          terms: terms.filter((t) => t.category === category).sort((a, b) => a.order - b.order),
        }))
        .filter((c) => c.terms.length > 0),
      citations: await this.citations.resolve(terms.flatMap((t) => t.citations)),
      reviewStatus: weakestStatus(terms.map((t) => t.reviewStatus)),
    };
  }
}
