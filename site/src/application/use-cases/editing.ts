import { isStaff, type User } from "@/domain/accounts/account";
import { markEdited, type EditableType } from "@/domain/editorial/editorial";
import { createPicture, createVideo, type PictureInput, type VideoInput } from "@/domain/editorial/media";
import { fail, ok, type Result } from "@/domain/shared/result";
import type { Citation } from "@/domain/shared/values";
import {
  SOURCE_KINDS,
  SOURCE_RELIABILITIES,
  type Source,
  type SourceKind,
  type SourceReliability,
} from "@/domain/sources/source";
import { describeContent } from "../editorial/describe";
import { EDIT_FIELDS, PICTURE_TYPES, VIDEO_TYPES } from "../editorial/fields";
import type { Clock, Tokens } from "../ports/accounts";
import type { ContentCache, ContentEditor, ContentRow, SourceWriter } from "../ports/editorial";
import type { SourceRepository } from "../ports/repositories";
import { FORBIDDEN } from "./accounts";

export interface SourceOption {
  readonly id: string;
  readonly label: string;
}

export interface ContentForEdit {
  readonly type: EditableType;
  readonly row: ContentRow;
  readonly title: string;
  readonly url: string;
  readonly sources: readonly SourceOption[];
  readonly allowsPicture: boolean;
  readonly allowsVideo: boolean;
}

export class GetContentForEdit {
  constructor(
    private readonly editor: ContentEditor,
    private readonly sources: SourceRepository,
  ) {}

  async execute(actor: User | null, type: EditableType, slug: string): Promise<Result<ContentForEdit | null>> {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    const row = await this.editor.findBySlug(type, slug);
    if (!row) return ok(null);
    const { title, url } = describeContent(type, row);
    return ok({
      type,
      row,
      title,
      url,
      sources: sourceOptions(await this.sources.list()),
      allowsPicture: PICTURE_TYPES.includes(type),
      allowsVideo: VIDEO_TYPES.includes(type),
    });
  }
}

export function sourceOptions(sources: readonly Source[]): SourceOption[] {
  return [...sources]
    .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"))
    .map((s) => ({ id: s.id, label: s.year ? `${s.title} (${s.author}, ${s.year})` : `${s.title} (${s.author})` }));
}

export interface SaveContentInput {
  readonly type: EditableType;
  readonly slug: string;
  readonly fields: unknown;
  readonly citations: readonly Citation[];
  readonly picture?: PictureInput;
  readonly video?: VideoInput;
  readonly changeSummary: string;
}

/**
 * Salva uma edição: valida os campos do tipo, a mídia e as fontes, devolve o conteúdo para a fila de revisão
 * e registra no histórico quem mudou o quê.
 */
export class SaveContent {
  constructor(
    private readonly editor: ContentEditor,
    private readonly sources: SourceRepository,
    private readonly cache: ContentCache,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(actor: User | null, input: SaveContentInput): Promise<Result> {
    if (!actor || !isStaff(actor)) return fail(FORBIDDEN);
    const row = await this.editor.findBySlug(input.type, input.slug);
    if (!row) return fail("Conteúdo não encontrado.");

    const parsed = EDIT_FIELDS[input.type].safeParse(input.fields);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Confira os campos do formulário.");
    const fields: Record<string, unknown> = { ...parsed.data };

    if (input.type === "kata") {
      const movements = (row.movements as readonly unknown[] | undefined)?.length ?? 0;
      if (movements > 0 && movements !== fields.movementCount)
        return fail(`A quantidade de movimentos precisa bater com o passo a passo, que tem ${movements}.`);
    }
    if (PICTURE_TYPES.includes(input.type) && input.picture) {
      const picture = createPicture(input.picture);
      if (!picture.ok) return picture;
      fields.picture = picture.value;
    }
    if (VIDEO_TYPES.includes(input.type) && input.video) {
      const video = createVideo(input.video);
      if (!video.ok) return video;
      fields.video = video.value;
    }

    const known = new Set((await this.sources.list()).map((s) => s.id));
    if (input.citations.some((c) => !known.has(c.sourceId))) return fail("Uma das citações aponta para uma fonte que não existe.");
    const state = markEdited(input.citations, input.changeSummary);
    if (!state.ok) return state;

    const title = describeContent(input.type, { ...row, ...fields } as ContentRow).title;
    await this.editor.save(input.type, row.id, fields, state.value, {
      id: this.tokens.newId(),
      contentType: input.type,
      contentId: row.id,
      contentTitle: title,
      action: "edited",
      resultingStatus: state.value.reviewStatus,
      userName: actor.displayName,
      at: this.clock.now(),
      comment: input.changeSummary.trim(),
    });
    this.cache.invalidate();
    return ok();
  }
}

export interface SourceInput {
  readonly title: string;
  readonly author: string;
  readonly kind: string;
  readonly reliability: string;
  readonly year: number | null;
  readonly publisher: string;
  readonly url: string;
  readonly notes: string;
}

/** Cadastra uma fonte nova para ser citada. Só endereços https, para o leitor conferir a origem. */
export class CreateSource {
  constructor(
    private readonly writer: SourceWriter,
    private readonly cache: ContentCache,
    private readonly tokens: Tokens,
  ) {}

  async execute(actor: User | null, input: SourceInput): Promise<Result<string>> {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    const title = input.title.trim();
    const author = input.author.trim();
    if (!title || title.length > 300) return fail("Informe o título (até 300 caracteres).");
    if (!author || author.length > 300) return fail("Informe o autor ou a instituição (até 300 caracteres).");
    if (!(SOURCE_KINDS as readonly string[]).includes(input.kind)) return fail("Escolha o tipo da fonte.");
    if (!(SOURCE_RELIABILITIES as readonly string[]).includes(input.reliability)) return fail("Escolha a confiabilidade.");
    if (input.year !== null && (input.year < 1000 || input.year > 2100)) return fail("Use um ano entre 1000 e 2100.");
    const url = input.url.trim();
    if (url && (!/^https:\/\/\S+$/.test(url) || url.length > 500)) return fail("O link precisa começar com https://.");
    if (input.publisher.trim().length > 200) return fail("Editora: no máximo 200 caracteres.");
    if (input.notes.trim().length > 1000) return fail("Notas: no máximo 1000 caracteres.");
    const id = this.tokens.newId();
    await this.writer.create({
      id,
      title,
      author,
      kind: input.kind as SourceKind,
      reliability: input.reliability as SourceReliability,
      year: input.year,
      publisher: input.publisher.trim() || null,
      url: url || null,
      notes: input.notes.trim() || null,
    });
    this.cache.invalidate();
    return ok(id);
  }
}
