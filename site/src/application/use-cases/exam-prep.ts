import type { User } from "@/domain/accounts/account";
import { compareByLearningOrder } from "@/domain/katas/kata";
import { fail, ok, type Result } from "@/domain/shared/result";
import {
  examProgress,
  isExamItemKey,
  isPreparable,
  kataItemKey,
  kumiteItemKey,
  levelIncludes,
  rankSlug,
  techniqueItemKey,
  type ExamItem,
  type ExamItemKind,
  type ExamProgress,
} from "@/domain/study/exam-prep";
import type { GradingRank } from "@/domain/training/training";
import type { CitationResolver } from "../citations";
import type {
  ExamProgressRepository,
  GradingRepository,
  KataRepository,
  KumiteFormRepository,
  KumiteRequirementRepository,
  TechniqueRepository,
} from "../ports/repositories";
import { byOrder, cite, type Cited } from "./shared";

export interface ExamGroup {
  readonly kind: ExamItemKind;
  readonly items: readonly ExamItem[];
  readonly progress: ExamProgress;
}

export interface ExamPrepView extends Cited {
  readonly ranks: readonly { readonly slug: string; readonly rank: string; readonly isDan: boolean }[];
  readonly selected: {
    readonly slug: string;
    readonly rank: string;
    readonly organization: string;
    readonly kumite: string | null;
    readonly notes: string | null;
    readonly groups: readonly ExamGroup[];
    readonly progress: ExamProgress;
  } | null;
  readonly done: readonly string[];
}

export class GetExamPrep {
  constructor(
    private readonly grading: GradingRepository,
    private readonly katas: KataRepository,
    private readonly techniques: TechniqueRepository,
    private readonly requirements: KumiteRequirementRepository,
    private readonly forms: KumiteFormRepository,
    private readonly progress: ExamProgressRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(input: { rank: string | null; userId: string | null }): Promise<ExamPrepView> {
    const [ranks, katas, techniques, requirements, forms, done] = await Promise.all([
      this.grading.list(),
      this.katas.list(),
      this.techniques.list(),
      this.requirements.list(),
      this.forms.list(),
      input.userId ? this.progress.listDone(input.userId) : Promise.resolve([] as readonly string[]),
    ]);
    const preparable = [...ranks].filter(isPreparable).sort(byOrder);
    const rank = preparable.find((r) => rankSlug(r.rank) === input.rank) ?? null;
    const doneSet = new Set(done);
    const base = {
      ranks: preparable.map((r) => ({ slug: rankSlug(r.rank), rank: r.rank, isDan: r.isDan })),
      done,
    };
    if (!rank) return { ...base, selected: null, ...(await cite(this.citations, preparable)) };

    const kataBySlug = new Map(katas.map((k) => [k.slug, k]));
    const techniqueById = new Map(techniques.map((t) => [t.id, t]));
    const formBySlug = new Map(forms.map((f) => [f.slug, f]));

    const examKatas = rank.katas.map((k) => kataBySlug.get(k) ?? k);
    const kataItems: ExamItem[] = examKatas.map((k) =>
      typeof k === "string"
        ? { key: kataItemKey(k), kind: "kata", label: k, detail: "Ainda sem página no site", href: null }
        : {
            key: kataItemKey(k.slug),
            kind: "kata",
            label: k.name.romaji,
            detail: `${k.movementCount} movimentos`,
            href: `/katas/${k.slug}`,
          },
    );

    const requirement = [...requirements].sort(byOrder).find((r) => levelIncludes(r.level, rank.rank)) ?? null;
    const form = requirement ? formBySlug.get(requirement.formSlug) : undefined;
    const kumiteItems: ExamItem[] =
      requirement && form
        ? requirement.attacks.map((attack) => ({
            key: kumiteItemKey(form.slug, attack),
            kind: "kumite",
            label: attack,
            detail: form.name.romaji,
            href: `/kumite#${form.slug}`,
          }))
        : [];

    const seen = new Set<string>();
    const techniqueItems: ExamItem[] = [];
    for (const kata of examKatas.filter((k) => typeof k !== "string").sort(compareByLearningOrder))
      for (const m of kata.movements)
        for (const id of [m.stanceId, m.techniqueId]) {
          const t = techniqueById.get(id);
          if (!t || seen.has(t.slug)) continue;
          seen.add(t.slug);
          techniqueItems.push({
            key: techniqueItemKey(t.slug),
            kind: "technique",
            label: t.name.romaji,
            detail: t.name.translation,
            href: `/tecnicas/${t.slug}`,
          });
        }

    const groups = (
      [
        ["kata", kataItems],
        ["kumite", kumiteItems],
        ["technique", techniqueItems],
      ] as const
    )
      .filter(([, items]) => items.length > 0)
      .map(([kind, items]) => ({ kind, items, progress: examProgress(items, doneSet) }));

    const sourced: GradingRank[] = [rank];
    return {
      ...base,
      selected: {
        slug: rankSlug(rank.rank),
        rank: rank.rank,
        organization: rank.organization,
        kumite: rank.kumite,
        notes: rank.notes,
        groups,
        progress: examProgress(groups.flatMap((g) => g.items), doneSet),
      },
      ...(await cite(this.citations, requirement ? [...sourced, requirement] : sourced)),
    };
  }
}

export class MarkExamItem {
  constructor(private readonly progress: ExamProgressRepository) {}

  async execute(actor: User | null, input: { itemKey: string; done: boolean }): Promise<Result> {
    if (!actor) return fail("Entre na sua conta para salvar o progresso.");
    if (!isExamItemKey(input.itemKey)) return fail("Item inválido.");
    await this.progress.set(actor.id, input.itemKey, input.done);
    return ok();
  }
}
