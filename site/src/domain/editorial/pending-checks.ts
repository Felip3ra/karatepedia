import type { CompetitionRule } from "../competition/competition";
import type { HistoryEvent } from "../heritage/heritage";
import type { Kata } from "../katas/kata";
import type { KumiteForm } from "../training/training";
import type { ContentType } from "./editorial";

/** O que um aviso "Conferir" aponta: contagem, passo a passo, regra, kumite ou divergência histórica. */
export const PENDING_CHECK_KINDS = ["kataCount", "stepByStep", "competitionRule", "kumite", "history"] as const;
export type PendingCheckKind = (typeof PENDING_CHECK_KINDS)[number];

export interface PendingCheck {
  readonly kind: PendingCheckKind;
  readonly type: ContentType;
  readonly title: string;
  readonly detail: string;
  readonly url: string;
}

const MARKER = "conferir";

/** A frase do aviso, a partir de "Conferir", ou nulo se o texto não tem aviso. */
export function excerpt(text: string): string | null {
  const start = text.toLowerCase().indexOf(MARKER);
  if (start < 0) return null;
  const end = text.indexOf(". ", start);
  return (end < 0 ? text.slice(start) : text.slice(start, end + 1)).trim();
}

/** Junta os avisos "Conferir" espalhados pelo conteúdo, na ordem do tipo e depois do título. */
export function findPendingChecks(content: {
  katas: readonly Kata[];
  rules: readonly CompetitionRule[];
  kumiteForms: readonly KumiteForm[];
  history: readonly HistoryEvent[];
}): PendingCheck[] {
  const checks: PendingCheck[] = [];
  for (const kata of content.katas) {
    const url = `/katas/${kata.slug}`;
    const count = excerpt(kata.description);
    if (count) checks.push({ kind: "kataCount", type: "kata", title: kata.name.romaji, detail: count, url });
    const flagged = kata.movements
      .filter((m) => m.notes?.toLowerCase().includes(MARKER))
      .map((m) => m.number)
      .sort((a, b) => a - b);
    if (flagged.length > 0) {
      const label = flagged.length === 1 ? "1 movimento a conferir" : `${flagged.length} movimentos a conferir`;
      checks.push({ kind: "stepByStep", type: "kata", title: kata.name.romaji, detail: `${label}: ${flagged.join(", ")}.`, url });
    }
  }
  for (const rule of content.rules)
    if (rule.note)
      checks.push({ kind: "competitionRule", type: "competition", title: rule.title, detail: rule.note, url: `/regras#${rule.slug}` });
  for (const form of content.kumiteForms)
    if (form.note)
      checks.push({ kind: "kumite", type: "kumite", title: form.name.romaji, detail: form.note, url: `/kumite#${form.slug}` });
  for (const e of content.history)
    if (e.note)
      checks.push({
        kind: "history",
        type: "history",
        title: `${e.year} · ${e.title}`,
        detail: e.note,
        url: e.styleSlug ? `/estilos/${e.styleSlug}` : `/historia#evento-${e.id}`,
      });
  const order = (k: PendingCheckKind) => PENDING_CHECK_KINDS.indexOf(k);
  return checks.sort((a, b) => order(a.kind) - order(b.kind) || a.title.localeCompare(b.title, "pt-BR"));
}
