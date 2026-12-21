"use server";

import { redirect } from "next/navigation";
import { useCases } from "@/composition/container";
import { RateLimiter } from "@/lib/rate-limit";
import { clientIp, endSession, safeNext, siteUrl, startSession } from "@/lib/session";

export interface FormState {
  readonly error?: string;
  readonly message?: string;
}

/** 10 tentativas a cada 15 minutos por IP: suficiente para quem errou a senha, pouco para quem chuta. */
const attempts = new RateLimiter(10, 15 * 60_000);
const field = (form: FormData, name: string) => String(form.get(name) ?? "");

export async function signInAction(_: FormState, form: FormData): Promise<FormState> {
  if (!attempts.take(await clientIp())) return { error: "Muitas tentativas. Espere alguns minutos e tente de novo." };
  const result = await useCases.signIn.execute({ email: field(form, "email"), password: field(form, "password") });
  if (!result.ok) return { error: result.error };
  await startSession(result.value);
  redirect(safeNext(form.get("proximo")));
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  if (!attempts.take(await clientIp())) return { error: "Muitas tentativas. Espere alguns minutos e tente de novo." };
  const result = await useCases.register.execute({
    email: field(form, "email"),
    displayName: field(form, "displayName"),
    password: field(form, "password"),
  });
  if (!result.ok) return { error: result.error };
  await startSession(result.value);
  redirect(safeNext(form.get("proximo")));
}

const resetRequests = new RateLimiter(5, 15 * 60_000);

export async function requestPasswordResetAction(_: FormState, form: FormData): Promise<FormState> {
  if (!resetRequests.take(await clientIp())) return { error: "Muitos pedidos. Espere alguns minutos e tente de novo." };
  const email = field(form, "email").trim();
  if (!email) return { error: "Informe o seu e-mail." };
  await useCases.requestPasswordReset.execute({ email, siteUrl: await siteUrl() });
  return {
    message: "Se houver uma conta com este e-mail, enviamos um link para criar a nova senha. Ele vale por 1 hora.",
  };
}

export async function resetPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  if (!attempts.take(await clientIp())) return { error: "Muitas tentativas. Espere alguns minutos e tente de novo." };
  if (field(form, "password") !== field(form, "confirm")) return { error: "As duas senhas não são iguais." };
  const result = await useCases.resetPassword.execute({ token: field(form, "token"), password: field(form, "password") });
  if (!result.ok) return { error: result.error };
  await startSession(result.value);
  redirect("/conta");
}

export async function signOutAction(): Promise<void> {
  await endSession();
  redirect("/");
}
