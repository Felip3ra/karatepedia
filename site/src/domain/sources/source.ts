export const SOURCE_KINDS = ["book", "officialDocument", "website", "video", "article"] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

/** Quão perto da origem a fonte está: os próprios mestres e órgãos oficiais vêm primeiro. */
export const SOURCE_RELIABILITIES = ["primary", "technicalReference", "historical", "complementary"] as const;
export type SourceReliability = (typeof SOURCE_RELIABILITIES)[number];

export interface Source {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly kind: SourceKind;
  readonly reliability: SourceReliability;
  readonly year: number | null;
  readonly publisher: string | null;
  readonly url: string | null;
  readonly notes: string | null;
}
