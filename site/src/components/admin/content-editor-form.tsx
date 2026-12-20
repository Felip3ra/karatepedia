"use client";

import { useFormAction } from "@/lib/use-form-action";
import { SaveIcon } from "lucide-react";
import Link from "next/link";
import { saveContentAction } from "@/app/admin/actions";
import type { FormState } from "@/app/conta/actions";
import type { SourceOption } from "@/application/use-cases/editing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { EditableType } from "@/domain/editorial/editorial";
import { COMMONS_IMAGE_HOST, COMMONS_PAGE_PREFIX } from "@/domain/editorial/media";
import type { Citation, JapaneseTerm, Picture, Video } from "@/domain/shared/values";
import { youTubeWatchUrl } from "@/domain/shared/values";
import type { EditorField } from "@/lib/editor-fields";
import { CitationsEditor } from "./citations-editor";
import { Field, FormMessage } from "./form-field";

interface Props {
  readonly type: EditableType;
  readonly slug: string;
  readonly fields: readonly EditorField[];
  readonly values: Record<string, unknown>;
  readonly citations: readonly Citation[];
  readonly sources: readonly SourceOption[];
  readonly picture?: Picture | null;
  readonly video?: Video | null;
  readonly allowsPicture: boolean;
  readonly allowsVideo: boolean;
}

export function ContentEditorForm(props: Props) {
  const { state, pending, onSubmit } = useFormAction<FormState>(saveContentAction.bind(null, props.type, props.slug), {});

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="glass space-y-5 rounded-2xl p-6">
        {props.fields.map((f) => (
          <EditorInput key={f.name} field={f} value={props.values[f.name]} />
        ))}
      </section>

      {props.allowsPicture && <PictureFields picture={props.picture ?? null} />}
      {props.allowsVideo && <VideoFields video={props.video ?? null} />}

      <section className="glass rounded-2xl p-6">
        <CitationsEditor initial={props.citations} sources={props.sources} />
        <p className="mt-3 text-xs text-muted-foreground">
          Fonte que não está na lista?{" "}
          <Link href="/admin/fontes/nova" target="_blank" className="text-shu-600 hover:underline dark:text-shu-400">
            Cadastre aqui
          </Link>{" "}
          e recarregue esta página.
        </p>
      </section>

      <section className="glass space-y-4 rounded-2xl p-6">
        <Field
          label="O que mudou?"
          htmlFor="changeSummary"
          hint="Vai para o histórico e para o revisor. Ex.: “Corrigi a data de nascimento conforme a JKA.”"
        >
          <Textarea id="changeSummary" name="changeSummary" rows={2} required maxLength={1000} />
        </Field>
        <FormMessage error={state.error} message={state.message} />
        <Button type="submit" size="lg" disabled={pending}>
          <SaveIcon /> {pending ? "Salvando…" : "Salvar e enviar para revisão"}
        </Button>
      </section>
    </form>
  );
}

function EditorInput({ field, value }: { field: EditorField; value: unknown }) {
  const id = `f-${field.name}`;
  if (field.kind === "term") {
    const term = (value as JapaneseTerm | undefined) ?? { kanji: "", romaji: "", translation: "" };
    return (
      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="mb-1.5 text-sm font-medium">{field.label}</legend>
        <Field label="Romaji" htmlFor={`${id}-romaji`}>
          <Input id={`${id}-romaji`} name={`${field.name}.romaji`} defaultValue={term.romaji} required maxLength={120} />
        </Field>
        <Field label="Kanji" htmlFor={`${id}-kanji`}>
          <Input id={`${id}-kanji`} name={`${field.name}.kanji`} defaultValue={term.kanji} maxLength={60} lang="ja" />
        </Field>
        <Field label="Tradução" htmlFor={`${id}-translation`}>
          <Input id={`${id}-translation`} name={`${field.name}.translation`} defaultValue={term.translation} maxLength={200} />
        </Field>
      </fieldset>
    );
  }
  const control =
    field.kind === "textarea" || field.kind === "lines" ? (
      <Textarea
        id={id}
        name={field.name}
        rows={field.rows ?? 3}
        defaultValue={field.kind === "lines" ? ((value as string[] | undefined) ?? []).join("\n") : String(value ?? "")}
      />
    ) : (
      <Input
        id={id}
        name={field.name}
        type={field.kind === "number" ? "number" : "text"}
        defaultValue={value === null || value === undefined ? "" : String(value)}
      />
    );
  return (
    <Field label={field.label} htmlFor={id} hint={field.hint}>
      {control}
    </Field>
  );
}

function PictureFields({ picture }: { picture: Picture | null }) {
  return (
    <fieldset className="glass space-y-4 rounded-2xl p-6">
      <legend className="sr-only">Foto</legend>
      <div>
        <p className="font-serif text-lg font-semibold">Foto</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Só da Wikimedia Commons, com licença livre (domínio público, CC0, CC BY ou CC BY-SA) e o crédito como a Commons
          mostra. Deixe o endereço em branco para remover.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Endereço do arquivo" htmlFor="p-url" hint={`${COMMONS_IMAGE_HOST}…`}>
          <Input id="p-url" name="picture.url" type="url" defaultValue={picture?.url ?? ""} />
        </Field>
        <Field label="Página na Commons" htmlFor="p-page" hint={`${COMMONS_PAGE_PREFIX}…`}>
          <Input id="p-page" name="picture.sourcePage" type="url" defaultValue={picture?.sourcePage ?? ""} />
        </Field>
        <Field label="Autor" htmlFor="p-author">
          <Input id="p-author" name="picture.author" defaultValue={picture?.author ?? ""} />
        </Field>
        <Field label="Licença" htmlFor="p-license" hint="Ex.: CC BY-SA 4.0, Domínio público.">
          <Input id="p-license" name="picture.license" defaultValue={picture?.license ?? ""} />
        </Field>
        <Field label="Link da licença" htmlFor="p-license-url">
          <Input id="p-license-url" name="picture.licenseUrl" type="url" defaultValue={picture?.licenseUrl ?? ""} />
        </Field>
        <Field label="Legenda" htmlFor="p-caption" hint="Também é o texto alternativo.">
          <Input id="p-caption" name="picture.caption" defaultValue={picture?.caption ?? ""} />
        </Field>
      </div>
    </fieldset>
  );
}

function VideoFields({ video }: { video: Video | null }) {
  return (
    <fieldset className="glass space-y-4 rounded-2xl p-6">
      <legend className="sr-only">Vídeo</legend>
      <div>
        <p className="font-serif text-lg font-semibold">Vídeo</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Só incorporado do YouTube, de canal confiável (federações, mestres), com o canal como crédito. O site não
          hospeda vídeos. Deixe o link em branco para remover.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Link do YouTube" htmlFor="v-url">
          <Input id="v-url" name="video.url" type="url" defaultValue={video ? youTubeWatchUrl(video) : ""} />
        </Field>
        <Field label="Canal" htmlFor="v-channel">
          <Input id="v-channel" name="video.channel" defaultValue={video?.channel ?? ""} />
        </Field>
        <Field label="O que o vídeo mostra" htmlFor="v-caption" className="sm:col-span-2">
          <Input id="v-caption" name="video.caption" defaultValue={video?.caption ?? ""} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="video.isVertical" defaultChecked={video?.isVertical ?? false} className="size-4 accent-shu-500" />
        Vídeo vertical (Shorts)
      </label>
    </fieldset>
  );
}
