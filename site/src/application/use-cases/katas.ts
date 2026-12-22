import {
  compareByLearningOrder,
  KATA_GROUPS,
  kiaiMovements,
  type Kata,
  type KataGroup,
  type KataMovement,
} from "@/domain/katas/kata";
import type { ReviewStatus } from "@/domain/shared/review-status";
import type { JapaneseTerm, Picture, Video } from "@/domain/shared/values";
import type { Style } from "@/domain/styles/style";
import type { Technique } from "@/domain/techniques/technique";
import type { CitationResolver, CitationView } from "../citations";
import { levelsOf, type KataListLevel, type RuleBook } from "@/domain/competition/competition";
import type { CompetitionKataListRepository, KataRepository, StyleRepository, TechniqueRepository } from "../ports/repositories";

export interface KataSummary {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly group: KataGroup;
  readonly movementCount: number;
  readonly styleSlug: string;
  readonly styleName: string;
  readonly hasVideo: boolean;
  readonly hasStepByStep: boolean;
  readonly reviewStatus: ReviewStatus;
}

export interface KataGroupView {
  readonly group: KataGroup;
  readonly katas: readonly KataSummary[];
}

export interface StyleOption {
  readonly slug: string;
  readonly name: string;
}

export interface KataCatalog {
  readonly styles: readonly StyleOption[];
  readonly groups: readonly KataGroupView[];
}

/** Lista as katas agrupadas na ordem de estudo, com o estilo de cada uma. */
export class ListKatas {
  constructor(
    private readonly katas: KataRepository,
    private readonly styles: StyleRepository,
  ) {}

  async execute(): Promise<KataCatalog> {
    const [katas, styles] = await Promise.all([this.katas.list(), this.styles.list()]);
    const styleById = new Map(styles.map((s) => [s.id, s]));
    const summaries = [...katas].sort(compareByLearningOrder).map((k) => summarize(k, styleById.get(k.styleId)));

    return {
      styles: [...styles].sort((a, b) => a.order - b.order).map((s) => ({ slug: s.slug, name: s.name.romaji })),
      groups: KATA_GROUPS.map((group) => ({ group, katas: summaries.filter((k) => k.group === group) })).filter(
        (g) => g.katas.length > 0,
      ),
    };
  }
}

export interface MovementView extends KataMovement {
  readonly technique: { readonly slug: string; readonly name: string } | null;
  readonly stance: { readonly slug: string; readonly name: string } | null;
}

export interface KataDetails {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly group: KataGroup;
  readonly movementCount: number;
  readonly embusenShape: string | null;
  readonly description: string;
  readonly formerName: string | null;
  readonly meaning: string | null;
  readonly origin: readonly string[];
  readonly debate: string | null;
  readonly style: { readonly slug: string; readonly name: string } | null;
  readonly video: Video | null;
  readonly picture: Picture | null;
  readonly movements: readonly MovementView[];
  readonly kiai: readonly number[];
  readonly techniques: readonly { readonly slug: string; readonly name: string; readonly count: number }[];
  /** Em que regulamentos a kata está listada e em que níveis. */
  readonly competition: readonly { readonly book: RuleBook; readonly levels: readonly KataListLevel[] }[];
  readonly previous: KataSummary | null;
  readonly next: KataSummary | null;
  readonly citations: readonly CitationView[];
  readonly reviewStatus: ReviewStatus;
}

/** Uma kata completa: passo a passo com nomes das técnicas, vídeo, fontes e vizinhas na ordem de estudo. */
export class GetKataDetails {
  constructor(
    private readonly katas: KataRepository,
    private readonly techniques: TechniqueRepository,
    private readonly styles: StyleRepository,
    private readonly citations: CitationResolver,
    private readonly kataLists: CompetitionKataListRepository,
  ) {}

  async execute(slug: string): Promise<KataDetails | null> {
    const kata = await this.katas.findBySlug(slug);
    if (!kata) return null;

    const [all, techniques, styles, citations, kataLists] = await Promise.all([
      this.katas.list(),
      this.techniques.list(),
      this.styles.list(),
      this.citations.resolve(kata.citations),
      this.kataLists.list(),
    ]);
    const techniqueById = new Map(techniques.map((t) => [t.id, t]));
    const styleById = new Map(styles.map((s) => [s.id, s]));
    const style = styleById.get(kata.styleId);
    const siblings = all.filter((k) => k.styleId === kata.styleId).sort(compareByLearningOrder);
    const index = siblings.findIndex((k) => k.id === kata.id);
    const neighbour = (i: number) => (siblings[i] ? summarize(siblings[i], style) : null);

    return {
      slug: kata.slug,
      name: kata.name,
      group: kata.group,
      movementCount: kata.movementCount,
      embusenShape: kata.embusenShape,
      description: kata.description,
      formerName: kata.formerName,
      meaning: kata.meaning,
      origin: kata.origin,
      debate: kata.debate,
      style: style ? { slug: style.slug, name: style.name.romaji } : null,
      video: kata.video,
      picture: kata.picture,
      movements: kata.movements.map((m) => ({
        ...m,
        technique: reference(techniqueById.get(m.techniqueId)),
        stance: reference(techniqueById.get(m.stanceId)),
      })),
      kiai: kiaiMovements(kata),
      techniques: countTechniques(kata, techniqueById),
      competition: kataLists.map((l) => ({ book: l.book, levels: levelsOf(l, kata.slug) })).filter((c) => c.levels.length > 0),
      previous: index > 0 ? neighbour(index - 1) : null,
      next: neighbour(index + 1),
      citations,
      reviewStatus: kata.reviewStatus,
    };
  }
}

function summarize(kata: Kata, style: Style | undefined): KataSummary {
  return {
    slug: kata.slug,
    name: kata.name,
    group: kata.group,
    movementCount: kata.movementCount,
    styleSlug: style?.slug ?? "",
    styleName: style?.name.romaji ?? "",
    hasVideo: kata.video !== null,
    hasStepByStep: kata.movements.length > 0,
    reviewStatus: kata.reviewStatus,
  };
}

function reference(technique: Technique | undefined) {
  return technique ? { slug: technique.slug, name: technique.name.romaji } : null;
}

function countTechniques(kata: Kata, techniqueById: Map<string, Technique>) {
  const counts = new Map<string, number>();
  for (const m of kata.movements) counts.set(m.techniqueId, (counts.get(m.techniqueId) ?? 0) + 1);
  return [...counts]
    .map(([id, count]) => ({ technique: techniqueById.get(id), count }))
    .filter((x): x is { technique: Technique; count: number } => x.technique !== undefined)
    .map(({ technique, count }) => ({ slug: technique.slug, name: technique.name.romaji, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
