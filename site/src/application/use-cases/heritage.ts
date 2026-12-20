import {
  HISTORY_ERAS,
  lifespan,
  MASTER_ERAS,
  PHILOSOPHY_TOPIC_KINDS,
  PRECEPT_SETS,
  type HistoryEra,
  type HistoryEvent,
  type Master,
  type MasterEra,
  type PhilosophyTopic,
  type PhilosophyTopicKind,
  type Precept,
  type PreceptSet,
} from "@/domain/heritage/heritage";
import { compareByLearningOrder } from "@/domain/katas/kata";
import type { ReviewStatus } from "@/domain/shared/review-status";
import type { JapaneseTerm, Picture } from "@/domain/shared/values";
import type { Style } from "@/domain/styles/style";
import type { CitationResolver, CitationView } from "../citations";
import type {
  HistoryRepository,
  KataRepository,
  MasterRepository,
  PhilosophyTopicRepository,
  PreceptRepository,
  StyleRepository,
} from "../ports/repositories";
import { byOrder, cite, type Cited, type Ref } from "./shared";

const toRef = (item: { readonly slug: string; readonly name: JapaneseTerm }): Ref => ({ slug: item.slug, name: item.name.romaji });

// ── Estilos ──────────────────────────────────────────────────────────────

export interface StyleSummary {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly founder: string;
  readonly lineage: Style["lineage"];
  readonly description: string;
  readonly kataCount: number;
  readonly picture: Picture | null;
  readonly reviewStatus: ReviewStatus;
}

export class ListStyles {
  constructor(
    private readonly styles: StyleRepository,
    private readonly katas: KataRepository,
  ) {}

  async execute(): Promise<readonly StyleSummary[]> {
    const [styles, katas] = await Promise.all([this.styles.list(), this.katas.list()]);
    return [...styles].sort(byOrder).map((s) => ({
      slug: s.slug,
      name: s.name,
      founder: s.founder,
      lineage: s.lineage,
      description: s.description,
      kataCount: katas.filter((k) => k.styleId === s.id).length,
      picture: s.picture,
      reviewStatus: s.reviewStatus,
    }));
  }
}

export interface StyleDetails extends Style {
  readonly founderMaster: Ref | null;
  readonly katas: readonly (Ref & { readonly kanji: string })[];
  readonly timeline: readonly HistoryEvent[];
  readonly citationViews: readonly CitationView[];
}

/** Um estilo com o fundador, as katas do site e os marcos da história ligados a ele. */
export class GetStyleDetails {
  constructor(
    private readonly styles: StyleRepository,
    private readonly katas: KataRepository,
    private readonly masters: MasterRepository,
    private readonly history: HistoryRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(slug: string): Promise<StyleDetails | null> {
    const style = await this.styles.findBySlug(slug);
    if (!style) return null;

    const [katas, founder, events, citationViews] = await Promise.all([
      this.katas.list(),
      style.founderSlug ? this.masters.findBySlug(style.founderSlug) : Promise.resolve(null),
      this.history.list(),
      this.citations.resolve(style.citations),
    ]);

    return {
      ...style,
      founderMaster: founder ? toRef(founder) : null,
      katas: katas
        .filter((k) => k.styleId === style.id)
        .sort(compareByLearningOrder)
        .map((k) => ({ ...toRef(k), kanji: k.name.kanji })),
      timeline: events.filter((e) => e.styleSlug === slug).sort((a, b) => a.year - b.year),
      citationViews,
    };
  }
}

// ── Mestres ──────────────────────────────────────────────────────────────

export interface MasterSummary {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly role: string;
  readonly lifespan: string;
  readonly picture: Picture | null;
}

export interface MasterEraView {
  readonly era: MasterEra;
  readonly masters: readonly MasterSummary[];
}

export class ListMasters {
  constructor(private readonly masters: MasterRepository) {}

  async execute(): Promise<readonly MasterEraView[]> {
    const masters = [...(await this.masters.list())].sort(byOrder);
    return MASTER_ERAS.map((era) => ({
      era,
      masters: masters
        .filter((m) => m.era === era)
        .map((m) => ({ slug: m.slug, name: m.name, role: m.role, lifespan: lifespan(m), picture: m.picture })),
    })).filter((e) => e.masters.length > 0);
  }
}

export interface MasterDetails extends Master {
  readonly lifespan: string;
  readonly teacherRefs: readonly Ref[];
  /** Mestres do site que treinaram com este. */
  readonly students: readonly Ref[];
  readonly founded: readonly Ref[];
  readonly timeline: readonly HistoryEvent[];
  readonly citationViews: readonly CitationView[];
}

/** Um mestre com a linhagem dos dois lados (professores e alunos), os estilos que fundou e a linha do tempo. */
export class GetMasterDetails {
  constructor(
    private readonly masters: MasterRepository,
    private readonly styles: StyleRepository,
    private readonly history: HistoryRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(slug: string): Promise<MasterDetails | null> {
    const master = await this.masters.findBySlug(slug);
    if (!master) return null;

    const [masters, styles, events, citationViews] = await Promise.all([
      this.masters.list(),
      this.styles.list(),
      this.history.list(),
      this.citations.resolve(master.citations),
    ]);
    const bySlug = new Map(masters.map((m) => [m.slug, m]));

    return {
      ...master,
      lifespan: lifespan(master),
      teacherRefs: master.teachers.flatMap((t) => {
        const teacher = bySlug.get(t);
        return teacher ? [toRef(teacher)] : [];
      }),
      students: masters
        .filter((m) => m.teachers.includes(slug))
        .sort(byOrder)
        .map(toRef),
      founded: styles.filter((s) => s.founderSlug === slug).map(toRef),
      timeline: events.filter((e) => e.masterSlug === slug).sort((a, b) => a.year - b.year),
      citationViews,
    };
  }
}

// ── História ─────────────────────────────────────────────────────────────

export interface HistoryEventView extends HistoryEvent {
  readonly master: Ref | null;
  readonly style: Ref | null;
}

export interface HistoryView extends Cited {
  readonly eras: readonly { readonly era: HistoryEra; readonly events: readonly HistoryEventView[] }[];
}

/** A linha do tempo inteira, dividida em eras, com links para mestres e estilos. */
export class GetHistory {
  constructor(
    private readonly history: HistoryRepository,
    private readonly masters: MasterRepository,
    private readonly styles: StyleRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<HistoryView> {
    const [events, masters, styles] = await Promise.all([this.history.list(), this.masters.list(), this.styles.list()]);
    const master = new Map(masters.map((m) => [m.slug, toRef(m)]));
    const style = new Map(styles.map((s) => [s.slug, toRef(s)]));
    const sorted = [...events].sort((a, b) => a.year - b.year);

    return {
      eras: HISTORY_ERAS.map((era) => ({
        era,
        events: sorted
          .filter((e) => e.era === era)
          .map((e) => ({
            ...e,
            master: (e.masterSlug && master.get(e.masterSlug)) || null,
            style: (e.styleSlug && style.get(e.styleSlug)) || null,
          })),
      })).filter((e) => e.events.length > 0),
      ...(await cite(this.citations, events)),
    };
  }
}

// ── Filosofia ────────────────────────────────────────────────────────────

export interface PhilosophyView extends Cited {
  readonly sets: readonly { readonly set: PreceptSet; readonly precepts: readonly Precept[] }[];
  readonly topics: readonly { readonly kind: PhilosophyTopicKind; readonly topics: readonly PhilosophyTopic[] }[];
}

/** Os preceitos (Dōjō kun, Niju kun, Itosu) e os temas (o nome, os conceitos, a etiqueta), cada um em ordem. */
export class GetPhilosophy {
  constructor(
    private readonly precepts: PreceptRepository,
    private readonly topics: PhilosophyTopicRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<PhilosophyView> {
    const [precepts, topics] = await Promise.all([this.precepts.list(), this.topics.list()]);
    return {
      sets: PRECEPT_SETS.map((set) => ({
        set,
        precepts: precepts.filter((p) => p.set === set).sort((a, b) => a.number - b.number),
      })),
      topics: PHILOSOPHY_TOPIC_KINDS.map((kind) => ({
        kind,
        topics: topics.filter((t) => t.kind === kind).sort(byOrder),
      })).filter((g) => g.topics.length > 0),
      ...(await cite(this.citations, [...precepts, ...topics])),
    };
  }
}
