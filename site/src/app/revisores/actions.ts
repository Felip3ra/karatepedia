"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/app/conta/actions";
import { useCases } from "@/composition/container";
import { isReportableType } from "@/domain/editorial/error-report";
import { RateLimiter } from "@/lib/rate-limit";
import { clientIp, getCurrentUser } from "@/lib/session";

/** 20 avisos por hora por IP: sobra para quem revisa uma kata inteira, falta para quem quer encher a fila. */
const reports = new RateLimiter(20, 60 * 60_000);

export async function reportErrorAction(type: string, slug: string, movement: number | null, _: FormState, form: FormData): Promise<FormState> {
  if (!isReportableType(type) || typeof slug !== "string" || (movement !== null && !Number.isInteger(movement))) return { error: "Pedido inválido." };
  if (!reports.take(await clientIp())) return { error: "Muitos avisos seguidos. Espere um pouco e tente de novo." };
  const result = await useCases.reportError.execute(await getCurrentUser(), {
    type,
    slug,
    movement,
    text: String(form.get("text") ?? ""),
    name: String(form.get("name") ?? "") || null,
  });
  if (!result.ok) return { error: result.error };
  return { message: "Obrigado! A equipe vai conferir nas fontes e corrigir se for o caso." };
}

export async function acceptReviewerInviteAction(token: string): Promise<FormState> {
  const result = await useCases.acceptReviewerInvite.execute(await getCurrentUser(), String(token));
  if (!result.ok) return { error: result.error };
  redirect("/admin/revisao");
}
