"use server";

import type { FormState } from "@/app/conta/actions";
import { useCases } from "@/composition/container";
import { ROLES, type Role } from "@/domain/accounts/account";
import { isContentType, isEditableType, type ReviewDecision } from "@/domain/editorial/editorial";
import type { Citation } from "@/domain/shared/values";
import { editorFields } from "@/lib/editor-fields";
import { getCurrentUser } from "@/lib/session";

const text = (form: FormData, name: string) => String(form.get(name) ?? "");
const DECISIONS: readonly ReviewDecision[] = ["submit", "approve", "requestChanges"];

export async function reviewAction(type: string, id: string, _: FormState, form: FormData): Promise<FormState> {
  const decision = text(form, "decision") as ReviewDecision;
  if (!isContentType(type) || !DECISIONS.includes(decision)) return { error: "Pedido inválido." };
  const result = await useCases.reviewContent.execute(await getCurrentUser(), {
    type,
    id,
    decision,
    comment: text(form, "comment") || null,
  });
  if (!result.ok) return { error: result.error };
  const done = { submit: "Enviado para revisão.", approve: "Aprovado.", requestChanges: "Devolvido para correção." };
  return { message: done[decision] };
}

/** Lê o formulário do editor de acordo com a descrição dos campos de cada tipo. */
function readFields(type: keyof typeof editorFields, form: FormData): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  for (const f of editorFields[type]) {
    if (f.kind === "term")
      fields[f.name] = { kanji: text(form, `${f.name}.kanji`), romaji: text(form, `${f.name}.romaji`), translation: text(form, `${f.name}.translation`) };
    else if (f.kind === "lines") fields[f.name] = text(form, f.name).split(/\r?\n/);
    else if (f.kind === "number") fields[f.name] = text(form, f.name).trim() === "" ? null : Number(text(form, f.name));
    else fields[f.name] = text(form, f.name);
  }
  return fields;
}

function readCitations(form: FormData): Citation[] {
  const ids = form.getAll("citation.sourceId").map(String);
  const locators = form.getAll("citation.locator").map(String);
  return ids.map((sourceId, i) => ({ sourceId, locator: locators[i]?.trim() || null })).filter((c) => c.sourceId);
}

export async function saveContentAction(type: string, slug: string, _: FormState, form: FormData): Promise<FormState> {
  if (!isEditableType(type)) return { error: "Tipo de conteúdo inválido." };
  const result = await useCases.saveContent.execute(await getCurrentUser(), {
    type,
    slug,
    fields: readFields(type, form),
    citations: readCitations(form),
    picture: form.has("picture.url")
      ? {
          url: text(form, "picture.url"),
          sourcePage: text(form, "picture.sourcePage"),
          author: text(form, "picture.author"),
          license: text(form, "picture.license"),
          licenseUrl: text(form, "picture.licenseUrl"),
          caption: text(form, "picture.caption"),
        }
      : undefined,
    video: form.has("video.url")
      ? {
          url: text(form, "video.url"),
          channel: text(form, "video.channel"),
          caption: text(form, "video.caption"),
          isVertical: form.get("video.isVertical") === "on",
        }
      : undefined,
    changeSummary: text(form, "changeSummary"),
  });
  if (!result.ok) return { error: result.error };
  return { message: "Salvo. O conteúdo voltou para a fila de revisão." };
}

export async function createSourceAction(_: FormState, form: FormData): Promise<FormState> {
  const year = text(form, "year").trim();
  const result = await useCases.createSource.execute(await getCurrentUser(), {
    title: text(form, "title"),
    author: text(form, "author"),
    kind: text(form, "kind"),
    reliability: text(form, "reliability"),
    year: year ? Number(year) : null,
    publisher: text(form, "publisher"),
    url: text(form, "url"),
    notes: text(form, "notes"),
  });
  if (!result.ok) return { error: result.error };
  return { message: "Fonte cadastrada. Ela já aparece na lista de citações dos editores." };
}

export async function setRoleAction(userId: string, role: string, enabled: boolean): Promise<FormState> {
  if (!(ROLES as readonly string[]).includes(role)) return { error: "Papel desconhecido." };
  const result = await useCases.setUserRole.execute(await getCurrentUser(), { userId, role: role as Role, enabled });
  return result.ok ? { message: "Papel atualizado." } : { error: result.error };
}

/** O link do convite aparece uma vez só, para quem o gerou. */
export async function createReviewerInviteAction(): Promise<{ error?: string; link?: string }> {
  const result = await useCases.createReviewerInvite.execute(await getCurrentUser());
  return result.ok ? { link: `/convite/revisor/${result.value}` } : { error: result.error };
}

export async function resolveReportAction(id: string, status: "fixed" | "dismissed"): Promise<FormState> {
  if (status !== "fixed" && status !== "dismissed") return { error: "Pedido inválido." };
  const result = await useCases.resolveErrorReport.execute(await getCurrentUser(), { id: String(id), status });
  return result.ok ? { message: "Aviso resolvido." } : { error: result.error };
}
