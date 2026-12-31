import { KATA_LIST_LEVELS, type KataListLevel } from "@/domain/competition/competition";
import {
  fallback,
  instructions,
  MAX_HISTORY_TURNS,
  NOTHING_FOUND,
  retrieve,
  type ChatDocument,
  type ChatDocumentKind,
  type ChatTurn,
} from "@/domain/chat/site-chat";
import type { ChatModel } from "../ports/chat-model";
import type {
  BunkaiRepository,
  CompetitionKataListRepository,
  CompetitionRuleRepository,
  GlossaryRepository,
  HistoryRepository,
  KataRepository,
  KihonRepository,
  KumiteFormRepository,
  KumiteRequirementRepository,
  MasterRepository,
  PhilosophyTopicRepository,
  PreceptRepository,
  StyleRepository,
  TechniqueRepository,
} from "../ports/repositories";
import { bunkaiUrl, movementsLabel } from "@/domain/katas/bunkai";
import { glossaryTermUrl } from "@/domain/glossary/glossary-term";
import type { PreceptSet } from "@/domain/heritage/heritage";

/** Âncora de cada conjunto de preceitos na página de filosofia. */
const PRECEPT_ANCHORS: Record<PreceptSet, string> = { dojoKun: "dojo-kun", nijuKun: "niju-kun", itosu: "itosu" };

/** Trecho do site usado na resposta; o número é o que aparece entre colchetes no texto. */

export interface ChatSource {
  readonly number: number;
  readonly title: string;
  readonly url: string;
  readonly kind: ChatDocumentKind;
}

export interface ChatAnswer {
  readonly text: string;
  readonly sources: readonly ChatSource[];
  /** false quando não há modelo configurado ou ele falhou: o texto é só a lista de trechos. */
  readonly fromModel: boolean;
}

const join = (...parts: (string | null | undefined)[]) => parts.filter((p) => p?.trim()).join(" · ") || null;

/** Todo o conteúdo publicado, em trechos que o chat pode citar. */
export class GetChatDocuments {
  constructor(
    private readonly repos: {
      readonly katas: KataRepository;
      readonly techniques: TechniqueRepository;
      readonly bunkai: BunkaiRepository;
      readonly styles: StyleRepository;
      readonly masters: MasterRepository;
      readonly glossary: GlossaryRepository;
      readonly kihon: KihonRepository;
      readonly kumiteForms: KumiteFormRepository;
      readonly kumiteRequirements: KumiteRequirementRepository;
      readonly history: HistoryRepository;
      readonly rules: CompetitionRuleRepository;
      readonly kataLists: CompetitionKataListRepository;
      readonly precepts: PreceptRepository;
      readonly philosophyTopics: PhilosophyTopicRepository;
    },
  ) {}

  async execute(): Promise<readonly ChatDocument[]> {
    const r = this.repos;
    const [katas, techniques, styles, masters, terms, kihon, forms, requirements, history, rules, kataLists, precepts, topics, bunkai] = await Promise.all([
      r.katas.list(),
      r.techniques.list(),
      r.styles.list(),
      r.masters.list(),
      r.glossary.list(),
      r.kihon.list(),
      r.kumiteForms.list(),
      r.kumiteRequirements.list(),
      r.history.list(),
      r.rules.list(),
      r.kataLists.list(),
      r.precepts.list(),
      r.philosophyTopics.list(),
      r.bunkai.list(),
    ]);
    const styleName = new Map(styles.map((s) => [s.id, s.name.romaji]));
    const doc = (kind: ChatDocumentKind, title: string, subtitle: string | null, url: string, text: string): ChatDocument => ({
      kind,
      title,
      subtitle,
      url,
      text: text.replace(/\s+/g, " ").trim(),
    });

    return [
      ...katas.map((k) =>
        doc("kata", k.name.romaji, join(k.name.kanji, k.name.translation, styleName.get(k.styleId)), `/katas/${k.slug}`, `${k.description} ${k.movementCount > 0 ? `${k.movementCount} movimentos.` : ""} ${k.formerName ? `Também chamada de ${k.formerName}.` : ""} ${k.meaning ?? ""} ${k.origin.join(" ")} ${k.debate ?? ""}`.trim()),
      ),
      ...techniques.map((t) =>
        doc(
          "technique",
          t.name.romaji,
          join(t.name.kanji, t.name.translation),
          `/tecnicas/${t.slug}`,
          `${t.summary} ${t.contactSurface ? `Acerta com: ${t.contactSurface}.` : ""} ${t.executionSteps.join(" ")} Erros comuns: ${t.commonErrors.join(" ")} ${t.styleNote ?? ""}`,
        ),
      ),
      // O nome da kata fica só no texto: no título, o bunkai passaria na frente da página da própria kata.
      ...bunkai.map((b) => {
        const kata = katas.find((k) => k.slug === b.kataSlug);
        const where = kata ? `${kata.name.romaji}, ${movementsLabel(b.movements)}` : "Bunkai";
        return doc("kata", `Bunkai: ${b.title}`, null, bunkaiUrl(b), `${where}. Segundo ${b.author}. ${b.situation ?? ""} ${b.paragraphs.join(" ")} ${b.note ?? ""}`);
      }),
      ...styles.map((s) =>
        doc("style", s.name.romaji, join(s.name.kanji, s.name.translation), `/estilos/${s.slug}`, `Fundador: ${s.founder}. ${s.origin ?? ""} ${s.description} ${s.traits.join(" ")} ${s.kataNote ?? ""}`),
      ),
      ...masters.map((m) =>
        doc(
          "master",
          m.name.romaji,
          join(m.name.kanji, m.role),
          `/mestres/${m.slug}`,
          `${m.birthYear ?? "?"}–${m.deathYear ?? "?"}, ${m.birthplace ?? ""}. ${m.summary} ${m.highlights.join(" ")} ${m.dateNote ?? ""} ${m.biography.map((b) => b.text).join(" ")}`,
        ),
      ),
      ...terms.map((g) => doc("glossary", g.term.romaji, join(g.term.kanji, g.term.translation), glossaryTermUrl(g), g.definition)),
      ...kihon.map((d) => doc("kihon", d.title, d.level, `/kihon#${d.slug}`, d.description)),
      ...forms.map((f) => {
        const exams = requirements.filter((q) => q.formSlug === f.slug).map((q) => `No exame de ${q.level} (JKA): ${q.attacks.join(", ")}.`);
        return doc("kumite", f.name.romaji, join(f.name.kanji, f.name.translation), `/kumite#${f.slug}`, `${exams.join(" ")} ${f.summary} ${f.points.join(" ")}`);
      }),
      ...history.map((e) => doc("history", e.title, e.dateLabel ?? String(e.year), `/historia#evento-${e.id}`, `${e.year}. ${e.description}`)),
      ...rules.map((q) => doc("competition", q.title, `Regras ${q.book.toUpperCase()}`, `/regras#${q.slug}`, `${q.summary} ${q.points.join(" ")}`)),
      ...kataLists.map((l) => {
        const style = styles.find((s) => s.slug === l.styleSlug)?.name.romaji ?? l.styleSlug;
        const names = (level: KataListLevel) => `${level}: ${l[level].map((k) => k.name).join(", ")}.`;
        return doc("competition", `Katas de competição: ${style}`, `Lista ${l.book.toUpperCase()}`, `/regras#katas-${l.book}-${l.styleSlug}`, KATA_LIST_LEVELS.map(names).join(" "));
      }),
      ...precepts.map((p) =>
        doc("philosophy", p.translation, p.japanese, `/filosofia#${PRECEPT_ANCHORS[p.set]}`, `${p.romaji}. ${p.explanation}`),
      ),
      ...topics.map((t) =>
        doc("philosophy", t.term.romaji, join(t.term.kanji, t.term.translation), `/filosofia#${t.slug}`, `${t.summary} ${t.paragraphs.join(" ")}`),
      ),
    ];
  }
}

export interface AskSiteInput {
  readonly question: string;
  readonly history: readonly ChatTurn[];
  readonly documents: readonly ChatDocument[];
  readonly signal?: AbortSignal;
}

/**
 * Responde uma pergunta só com o conteúdo do site: acha os trechos, pede ao modelo uma resposta que cite cada um
 * e, sem modelo (ou se ele falhar), devolve os próprios trechos.
 */
export class AskSite {
  constructor(private readonly model: ChatModel) {}

  async execute({ question, history, documents, signal }: AskSiteInput): Promise<ChatAnswer> {
    const previous = history.findLast((t) => t.role === "user")?.text;
    const excerpts = retrieve(documents, question, previous);
    if (excerpts.length === 0) return { text: NOTHING_FOUND, sources: [], fromModel: false };

    const sources = excerpts.map((d, i) => ({ number: i + 1, title: d.title, url: d.url, kind: d.kind }));

    if (this.model.isConfigured) {
      const conversation = [...history.slice(-MAX_HISTORY_TURNS), { role: "user" as const, text: question }];
      const text = await this.model.complete(instructions(excerpts), conversation, signal);
      if (text?.trim()) return { text: text.trim(), sources, fromModel: true };
    }

    return { text: fallback(excerpts), sources, fromModel: false };
  }
}
