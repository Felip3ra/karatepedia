import type { ContentType, EditableType, EditorialEvent, ReviewState } from "@/domain/editorial/editorial";
import type { CitedContent } from "@/domain/shared/values";
import type { Source } from "@/domain/sources/source";

/** Uma linha de conteúdo citado, de qualquer tipo, com o estado editorial. */
export type ContentRow = CitedContent & { readonly reviewedBy: string | null } & Record<string, unknown>;

export interface EditorialStore {
  /** Todo o conteúdo citado, de todos os tipos (são poucas centenas de linhas). */
  listAll(): Promise<readonly { type: ContentType; row: ContentRow }[]>;
  find(type: ContentType, id: string): Promise<ContentRow | null>;
  /** Grava o novo estado e o evento na mesma transação. */
  saveReview(type: ContentType, id: string, state: ReviewState, event: EditorialEvent): Promise<void>;
  history(filter: { type?: ContentType; contentId?: string; take: number }): Promise<readonly EditorialEvent[]>;
}

export interface ContentEditor {
  findBySlug(type: EditableType, slug: string): Promise<ContentRow | null>;
  /** Grava os campos editados, o novo estado editorial e o evento "editado" na mesma transação. */
  save(
    type: EditableType,
    id: string,
    fields: Record<string, unknown>,
    state: ReviewState,
    event: EditorialEvent,
  ): Promise<void>;
}

export interface SourceWriter {
  create(source: Source): Promise<void>;
}

/** Limpa o cache das páginas públicas quando o conteúdo muda. */
export interface ContentCache {
  invalidate(): void;
}
