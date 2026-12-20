import {
  NO_KUMITE,
  type GradingRank,
  type KihonDrill,
  type KihonStep,
  type KumiteForm,
  type KumiteRequirement,
} from "@/domain/training/training";
import type { CitationResolver } from "../citations";
import type {
  GradingRepository,
  KataRepository,
  KihonRepository,
  KumiteFormRepository,
  KumiteRequirementRepository,
  TechniqueRepository,
} from "../ports/repositories";
import { byOrder, cite, techniqueRef, type Cited, type Ref } from "./shared";

// ── Graduação ────────────────────────────────────────────────────────────

/** Kata pedida no exame: com link quando está no site, só o nome quando não está. */
export interface RequiredKata {
  readonly name: string;
  readonly slug: string | null;
}

export interface GradingRankView extends Omit<GradingRank, "katas"> {
  readonly katas: readonly RequiredKata[];
}

export interface GradingView extends Cited {
  readonly organizations: readonly { readonly organization: string; readonly ranks: readonly GradingRankView[] }[];
}

export class GetGrading {
  constructor(
    private readonly grading: GradingRepository,
    private readonly katas: KataRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<GradingView> {
    const [ranks, katas] = await Promise.all([this.grading.list(), this.katas.list()]);
    const kataBySlug = new Map(katas.map((k) => [k.slug, k]));
    const sorted = [...ranks].sort(byOrder);
    const organizations = [...new Set(sorted.map((r) => r.organization))];

    return {
      organizations: organizations.map((organization) => ({
        organization,
        ranks: sorted
          .filter((r) => r.organization === organization)
          .map((r) => ({
            ...r,
            katas: r.katas.map((k) => {
              const kata = kataBySlug.get(k);
              return kata ? { name: kata.name.romaji, slug: kata.slug } : { name: k, slug: null };
            }),
          })),
      })),
      ...(await cite(this.citations, ranks)),
    };
  }
}

// ── Kihon ────────────────────────────────────────────────────────────────

export interface KihonStepView extends KihonStep {
  readonly technique: Ref | null;
  readonly stance: Ref | null;
}

export interface KihonDrillView extends Omit<KihonDrill, "steps"> {
  readonly steps: readonly KihonStepView[];
}

export interface KihonView extends Cited {
  readonly drills: readonly KihonDrillView[];
}

export class GetKihon {
  constructor(
    private readonly kihon: KihonRepository,
    private readonly techniques: TechniqueRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<KihonView> {
    const [drills, techniques] = await Promise.all([this.kihon.list(), this.techniques.list()]);
    const byId = new Map(techniques.map((t) => [t.id, t]));

    return {
      drills: [...drills].sort(byOrder).map((d) => ({
        ...d,
        steps: [...d.steps]
          .sort(byOrder)
          .map((s) => ({ ...s, technique: techniqueRef(byId.get(s.techniqueId)), stance: techniqueRef(byId.get(s.stanceId)) })),
      })),
      ...(await cite(this.citations, drills)),
    };
  }
}

// ── Kumite ───────────────────────────────────────────────────────────────

export interface KumiteRequirementView extends KumiteRequirement {
  readonly form: Ref | null;
}

export interface KumiteView extends Cited {
  readonly forms: readonly KumiteForm[];
  readonly requirements: readonly KumiteRequirementView[];
}

/** As formas de kumite na ordem de aprendizado e o que cada exame pede. */
export class GetKumite {
  constructor(
    private readonly forms: KumiteFormRepository,
    private readonly requirements: KumiteRequirementRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<KumiteView> {
    const [forms, requirements] = await Promise.all([this.forms.list(), this.requirements.list()]);
    const formBySlug = new Map(forms.map((f) => [f.slug, f]));

    return {
      forms: [...forms].sort(byOrder),
      requirements: [...requirements].sort(byOrder).map((r) => {
        const form = r.formSlug === NO_KUMITE ? undefined : formBySlug.get(r.formSlug);
        return { ...r, form: form ? { slug: form.slug, name: form.name.romaji } : null };
      }),
      ...(await cite(this.citations, [...forms, ...requirements])),
    };
  }
}

