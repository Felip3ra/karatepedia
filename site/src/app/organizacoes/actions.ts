"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/conta/actions";
import type { OrganizationCommand } from "@/application/use-cases/organizations";
import { useCases } from "@/composition/container";
import {
  EXAM_SCORES,
  EXAM_SECTIONS,
  ORGANIZATION_ROLES,
  type ExamItem,
  type ExamScore,
  type ExamSection,
  type OrganizationRole,
} from "@/domain/organizations/organization";
import { getCurrentUser } from "@/lib/session";

export interface OrgFormState extends FormState {
  readonly link?: string;
  readonly redirectTo?: string;
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "");
const optional = (form: FormData, name: string) => text(form, name).trim() || null;
const lines = (form: FormData, name: string) => text(form, name).split(/\r?\n/);
const role = (value: string): OrganizationRole =>
  (ORGANIZATION_ROLES as readonly string[]).includes(value) ? (value as OrganizationRole) : "member";

export async function createOrganizationAction(_: OrgFormState, form: FormData): Promise<OrgFormState> {
  const result = await useCases.createOrganization.execute(await getCurrentUser(), {
    name: text(form, "name"),
    acronym: text(form, "acronym"),
    description: optional(form, "description"),
    responsibleEmail: text(form, "responsibleEmail"),
  });
  if (!result.ok) return { error: result.error };
  redirect(`/organizacoes/${result.value}`);
}

/** Lê o formulário de acordo com o campo "kind" (cada formulário do responsável diz qual comando é). */
function readCommand(form: FormData): OrganizationCommand | null {
  const kind = text(form, "kind");
  switch (kind) {
    case "updateDetails":
      return { kind, name: text(form, "name"), acronym: text(form, "acronym"), description: optional(form, "description") };
    case "addMember":
      return { kind, email: text(form, "email"), role: role(text(form, "role")) };
    case "removeMember":
      return { kind, memberId: text(form, "memberId") };
    case "setRole":
      return { kind, memberId: text(form, "memberId"), role: role(text(form, "role")) };
    case "setCurrentRank":
      return { kind, memberId: text(form, "memberId"), rankId: optional(form, "rankId") };
    case "saveRank": {
      const months = text(form, "minMonths").trim();
      return {
        kind,
        rankId: optional(form, "rankId"),
        data: {
          name: text(form, "name"),
          grade: text(form, "grade"),
          beltColor: text(form, "beltColor"),
          requirements: optional(form, "requirements"),
          katas: lines(form, "katas"),
          kihon: lines(form, "kihon"),
          kumite: optional(form, "kumite"),
          emphasis: optional(form, "emphasis"),
          theory: lines(form, "theory"),
          minMonths: months ? Number(months) : null,
        },
      };
    }
    case "moveRank":
      return { kind, rankId: text(form, "rankId"), direction: text(form, "direction") === "-1" ? -1 : 1 };
    case "removeRank":
      return { kind, rankId: text(form, "rankId") };
    case "importProgram":
      return { kind, json: text(form, "json") };
    case "saveExam": {
      const sections = form.getAll("item.section").map(String);
      const names = form.getAll("item.name").map(String);
      const scores = form.getAll("item.score").map(String);
      const comments = form.getAll("item.comment").map(String);
      const items: ExamItem[] = names
        .map((item, i) => ({
          section: sections[i] as ExamSection,
          item,
          score: scores[i] as ExamScore,
          comment: comments[i]?.trim() || null,
        }))
        .filter((i) => i.item.trim() && (EXAM_SCORES as readonly string[]).includes(i.score))
        .map((i) => ({ ...i, section: (EXAM_SECTIONS as readonly string[]).includes(i.section) ? i.section : "theory" }));
      return {
        kind,
        memberId: text(form, "memberId"),
        examId: optional(form, "examId"),
        exam: {
          rankId: text(form, "rankId"),
          date: text(form, "date"),
          passed: form.get("passed") === "on",
          notes: optional(form, "notes"),
          items,
        },
      };
    }
    case "removeExam":
      return { kind, memberId: text(form, "memberId"), examId: text(form, "examId") };
    case "recordTraining":
      return { kind, date: text(form, "date"), presentMemberIds: form.getAll("present").map(String), notes: optional(form, "notes") };
    case "removeTraining":
      return { kind, trainingId: text(form, "trainingId") };
    case "revokeInvite":
      return { kind, inviteId: text(form, "inviteId") };
    default:
      return null;
  }
}

const DONE: Partial<Record<OrganizationCommand["kind"], string>> = {
  updateDetails: "Dados salvos.",
  addMember: "Pessoa adicionada.",
  removeMember: "Pessoa removida.",
  saveRank: "Faixa salva.",
  removeRank: "Faixa removida.",
  importProgram: "Programa importado.",
  saveExam: "Exame salvo.",
  removeExam: "Exame apagado.",
  recordTraining: "Presença salva.",
  removeTraining: "Treino apagado.",
  revokeInvite: "Convite revogado.",
};

export async function organizationAction(slug: string, _: OrgFormState, form: FormData): Promise<OrgFormState> {
  const command = readCommand(form);
  if (!command) return { error: "Pedido inválido." };
  const result = await useCases.changeOrganization.execute(await getCurrentUser(), slug, command);
  if (!result.ok) return { error: result.error };
  refresh();
  const next = text(form, "redirectTo");
  if (next.startsWith(`/organizacoes/${slug}`)) redirect(next);
  return { message: DONE[command.kind] ?? "Salvo." };
}

export async function createInviteAction(slug: string, _: OrgFormState, form: FormData): Promise<OrgFormState> {
  const result = await useCases.createInvite.execute(await getCurrentUser(), slug, Number(text(form, "validDays")) || 14);
  if (!result.ok) return { error: result.error };
  refresh();
  return { message: "Link criado. Copie agora: por segurança, ele não aparece de novo.", link: `/convite/${result.value}` };
}

export async function acceptInviteAction(token: string): Promise<OrgFormState> {
  const result = await useCases.acceptInvite.execute(await getCurrentUser(), token);
  if (!result.ok) return { error: result.error };
  redirect(`/organizacoes/${result.value}?aba=progresso`);
}
