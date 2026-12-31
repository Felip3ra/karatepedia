import type { ReviewStatus } from "../shared/review-status";
import { fail, ok, type Result } from "../shared/result";
import type { Citation } from "../shared/values";

/** Cada tipo de conteúdo que passa pelo fluxo editorial (um por tabela de conteúdo citado). */
export const CONTENT_TYPES = [
  "kata",
  "technique",
  "bunkai",
  "kihon",
  "master",
  "style",
  "history",
  "precept",
  "philosophyTopic",
  "grading",
  "glossary",
  "competition",
  "comparison",
  "kumite",
  "kumiteRequirement",
] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

/** Tipos com editor no site. Os demais são revisados, mas editados pelos arquivos de conteúdo. */
export const EDITABLE_TYPES = ["kata", "technique", "master", "style", "glossary", "competition", "kumite"] as const;
export type EditableType = (typeof EDITABLE_TYPES)[number];

export const isContentType = (value: string): value is ContentType => (CONTENT_TYPES as readonly string[]).includes(value);
export const isEditableType = (value: string): value is EditableType =>
  (EDITABLE_TYPES as readonly string[]).includes(value);

export const EDITORIAL_ACTIONS = ["submitted", "approved", "changesRequested", "edited"] as const;
export type EditorialAction = (typeof EDITORIAL_ACTIONS)[number];

export type ReviewDecision = "submit" | "approve" | "requestChanges";

/** Registro imutável de uma decisão editorial: quem fez o quê, quando e por quê. */
export interface EditorialEvent {
  readonly id: string;
  readonly contentType: ContentType;
  readonly contentId: string;
  /** Título no momento da decisão, para o histórico continuar legível se o título mudar. */
  readonly contentTitle: string;
  readonly action: EditorialAction;
  readonly resultingStatus: ReviewStatus;
  readonly userName: string;
  readonly at: Date;
  readonly comment: string | null;
}

/** O estado editorial de um conteúdo: o que as transições leem e mudam. */
export interface ReviewState {
  readonly reviewStatus: ReviewStatus;
  readonly reviewedBy: string | null;
  readonly citations: readonly Citation[];
}

export const MAX_COMMENT_LENGTH = 1000;

/**
 * Aplica uma decisão de revisão. Toda decisão exige fonte citada; aprovar exige que o conteúdo
 * esteja na fila; devolver exige explicar o que corrigir.
 */
export function decide(
  state: ReviewState,
  decision: ReviewDecision,
  userName: string,
  comment: string | null,
): Result<{ state: ReviewState; action: EditorialAction }> {
  const note = comment?.trim() || null;
  if (note && note.length > MAX_COMMENT_LENGTH) return fail("O comentário é longo demais.");
  switch (decision) {
    case "submit":
      if (state.citations.length === 0) return fail(MISSING_CITATION);
      if (state.reviewStatus === "pendingReview") return fail("Este conteúdo já está aguardando revisão.");
      return ok({ state: { ...state, reviewStatus: "pendingReview", reviewedBy: null }, action: "submitted" });
    case "approve":
      if (state.citations.length === 0) return fail(MISSING_CITATION);
      if (state.reviewStatus !== "pendingReview")
        return fail("Só é possível aprovar conteúdo que está aguardando revisão.");
      return ok({ state: { ...state, reviewStatus: "reviewed", reviewedBy: userName.trim() }, action: "approved" });
    case "requestChanges":
      if (!note) return fail("Explique o que precisa ser corrigido.");
      if (state.reviewStatus === "draft") return fail("Este conteúdo já está em escrita.");
      return ok({ state: { ...state, reviewStatus: "draft", reviewedBy: null }, action: "changesRequested" });
  }
}

/** Uma edição troca as citações e devolve o conteúdo para a fila de revisão, mesmo se já estava aprovado. */
export function markEdited(citations: readonly Citation[], changeSummary: string): Result<ReviewState> {
  const distinct = dedupeCitations(citations);
  if (distinct.length === 0) return fail(MISSING_CITATION);
  if (!changeSummary.trim()) return fail("Descreva o que mudou: isso vai para o histórico e para o revisor.");
  if (changeSummary.trim().length > MAX_COMMENT_LENGTH) return fail("O resumo da mudança é longo demais.");
  return ok({ reviewStatus: "pendingReview", reviewedBy: null, citations: distinct });
}

export function dedupeCitations(citations: readonly Citation[]): Citation[] {
  const seen = new Set<string>();
  return citations
    .map((c) => ({ sourceId: c.sourceId.trim(), locator: c.locator?.trim() || null }))
    .filter((c) => c.sourceId && !seen.has(`${c.sourceId}|${c.locator}`) && seen.add(`${c.sourceId}|${c.locator}`));
}

const MISSING_CITATION = "Todo conteúdo precisa de pelo menos uma fonte citada.";
