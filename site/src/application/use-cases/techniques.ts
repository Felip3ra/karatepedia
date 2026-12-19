import { compareByLearningOrder } from "@/domain/katas/kata";
import type { ReviewStatus } from "@/domain/shared/review-status";
import type { JapaneseTerm, Picture } from "@/domain/shared/values";
import { TECHNIQUE_CATEGORIES, type Technique, type TechniqueCategory } from "@/domain/techniques/technique";
import type { CitationResolver, CitationView } from "../citations";
import type { KataRepository, TechniqueRepository } from "../ports/repositories";

export interface TechniqueSummary {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly category: TechniqueCategory;
  readonly summary: string;
  readonly reviewStatus: ReviewStatus;
}

export interface TechniqueCategoryView {
  readonly category: TechniqueCategory;
  readonly techniques: readonly TechniqueSummary[];
}

/** As técnicas agrupadas por categoria: bases, guardas, socos, golpes, defesas e chutes. */
export class ListTechniques {
  constructor(private readonly techniques: TechniqueRepository) {}

  async execute(): Promise<readonly TechniqueCategoryView[]> {
    const all = await this.techniques.list();
    return TECHNIQUE_CATEGORIES.map((category) => ({
      category,
      techniques: all
        .filter((t) => t.category === category)
        .map(summarize)
        .sort((a, b) => a.name.romaji.localeCompare(b.name.romaji)),
    })).filter((g) => g.techniques.length > 0);
  }
}

export interface TechniqueDetails {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly category: TechniqueCategory;
  readonly summary: string;
  readonly contactSurface: string | null;
  readonly styleNote: string | null;
  readonly executionSteps: readonly string[];
  readonly commonErrors: readonly string[];
  readonly picture: Picture | null;
  /** Katas em que a técnica aparece no passo a passo, na ordem de estudo. */
  readonly usedIn: readonly { readonly slug: string; readonly name: string; readonly times: number }[];
  readonly related: readonly TechniqueSummary[];
  readonly citations: readonly CitationView[];
  readonly reviewStatus: ReviewStatus;
}

export class GetTechniqueDetails {
  constructor(
    private readonly techniques: TechniqueRepository,
    private readonly katas: KataRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(slug: string): Promise<TechniqueDetails | null> {
    const technique = await this.techniques.findBySlug(slug);
    if (!technique) return null;

    const [katas, all, citations] = await Promise.all([
      this.katas.list(),
      this.techniques.list(),
      this.citations.resolve(technique.citations),
    ]);

    const usedIn = [...katas]
      .sort(compareByLearningOrder)
      .map((k) => ({
        slug: k.slug,
        name: k.name.romaji,
        times: k.movements.filter((m) => m.techniqueId === technique.id || m.stanceId === technique.id).length,
      }))
      .filter((k) => k.times > 0);

    return {
      ...pick(technique),
      picture: technique.picture,
      usedIn,
      related: all
        .filter((t) => t.category === technique.category && t.id !== technique.id)
        .map(summarize)
        .slice(0, 6),
      citations,
    };
  }
}

function summarize(t: Technique): TechniqueSummary {
  return { slug: t.slug, name: t.name, category: t.category, summary: t.summary, reviewStatus: t.reviewStatus };
}

function pick(t: Technique) {
  return {
    slug: t.slug,
    name: t.name,
    category: t.category,
    summary: t.summary,
    contactSurface: t.contactSurface,
    styleNote: t.styleNote,
    executionSteps: t.executionSteps,
    commonErrors: t.commonErrors,
    reviewStatus: t.reviewStatus,
  };
}
