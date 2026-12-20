import { RULE_BOOKS, RULE_TOPICS, type CompetitionRule, type RuleBook, type RuleComparison, type RuleTopic } from "@/domain/competition/competition";
import { BODY_REGIONS, usesWeapon, vitalPointRegion, type BodyRegion } from "@/domain/glossary/body";
import type { GlossaryCategory, GlossaryTerm } from "@/domain/glossary/glossary-term";
import { SOURCE_RELIABILITIES, type Source, type SourceReliability } from "@/domain/sources/source";
import type { CitationResolver } from "../citations";
import type {
  CompetitionRuleRepository,
  GlossaryRepository,
  RuleComparisonRepository,
  SourceRepository,
  TechniqueRepository,
} from "../ports/repositories";
import { byOrder, cite, techniqueRef, type Cited, type Ref } from "./shared";

// ── Regras de competição ─────────────────────────────────────────────────

export interface RuleBookView {
  readonly book: RuleBook;
  readonly topics: readonly { readonly topic: RuleTopic; readonly rules: readonly CompetitionRule[] }[];
}

export interface CompetitionView extends Cited {
  readonly books: readonly RuleBookView[];
  readonly comparisons: readonly RuleComparison[];
}

/** Os regulamentos da WKF e da JKA, por assunto, e a comparação lado a lado. */
export class GetCompetitionRules {
  constructor(
    private readonly rules: CompetitionRuleRepository,
    private readonly comparisons: RuleComparisonRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<CompetitionView> {
    const [rules, comparisons] = await Promise.all([this.rules.list(), this.comparisons.list()]);
    const sorted = [...rules].sort(byOrder);

    return {
      books: RULE_BOOKS.map((book) => ({
        book,
        topics: RULE_TOPICS.map((topic) => ({
          topic,
          rules: sorted.filter((r) => r.book === book && r.topic === topic),
        })).filter((t) => t.rules.length > 0),
      })),
      comparisons: [...comparisons].sort(byOrder),
      ...(await cite(this.citations, [...rules, ...comparisons])),
    };
  }
}

// ── Armas naturais e kyūsho ──────────────────────────────────────────────

export interface BodyWeaponView extends GlossaryTerm {
  /** Técnicas do catálogo que golpeiam ou defendem com esta arma. */
  readonly techniques: readonly Ref[];
}

export interface BodyWeaponsView extends Cited {
  readonly groups: readonly { readonly category: GlossaryCategory; readonly weapons: readonly BodyWeaponView[] }[];
}

const WEAPON_CATEGORIES = ["handWeapons", "footWeapons"] as const satisfies readonly GlossaryCategory[];

export class GetBodyWeapons {
  constructor(
    private readonly glossary: GlossaryRepository,
    private readonly techniques: TechniqueRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<BodyWeaponsView> {
    const [weapons, techniques] = await Promise.all([this.glossary.list(WEAPON_CATEGORIES), this.techniques.list()]);
    const catalog = [...techniques].sort((a, b) => a.name.romaji.localeCompare(b.name.romaji));

    return {
      groups: WEAPON_CATEGORIES.map((category) => ({
        category,
        weapons: weapons
          .filter((w) => w.category === category)
          .sort(byOrder)
          .map((w) => ({
            ...w,
            techniques: catalog
              .filter((t) => usesWeapon(t.contactSurface, w.term) || usesWeapon(t.name.romaji, w.term))
              .map((t) => techniqueRef(t)!),
          })),
      })),
      ...(await cite(this.citations, weapons)),
    };
  }
}

export interface VitalPointsView extends Cited {
  readonly regions: readonly { readonly region: BodyRegion; readonly points: readonly GlossaryTerm[] }[];
}

/** Os pontos vitais agrupados por região do corpo, da cabeça às costas. */
export class GetVitalPoints {
  constructor(
    private readonly glossary: GlossaryRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<VitalPointsView> {
    const points = [...(await this.glossary.list(["vitalPoints"]))].sort(byOrder);
    return {
      regions: BODY_REGIONS.map((region) => ({
        region,
        points: points.filter((p) => vitalPointRegion(p.slug) === region),
      })).filter((r) => r.points.length > 0),
      ...(await cite(this.citations, points)),
    };
  }
}

// ── Fontes ───────────────────────────────────────────────────────────────

export interface SourcesView {
  readonly groups: readonly { readonly reliability: SourceReliability; readonly sources: readonly Source[] }[];
}

/** Todas as fontes, das mais próximas da origem (os próprios mestres e órgãos oficiais) às complementares. */
export class ListSources {
  constructor(private readonly sources: SourceRepository) {}

  async execute(): Promise<SourcesView> {
    const sources = await this.sources.list();
    return {
      groups: SOURCE_RELIABILITIES.map((reliability) => ({
        reliability,
        sources: sources.filter((s) => s.reliability === reliability),
      })).filter((g) => g.sources.length > 0),
    };
  }
}
