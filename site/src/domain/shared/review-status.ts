/** Estado editorial de um conteúdo: rascunho, aguardando revisão ou revisado por um sensei. */
export const REVIEW_STATUSES = ["draft", "pendingReview", "reviewed"] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

/** O estado mais fraco de um conjunto: uma página só é "revisada" se tudo nela for. */
export function weakestStatus(statuses: readonly ReviewStatus[]): ReviewStatus {
  if (statuses.length === 0) return "draft";
  return statuses.reduce((weakest, s) =>
    REVIEW_STATUSES.indexOf(s) < REVIEW_STATUSES.indexOf(weakest) ? s : weakest,
  );
}
