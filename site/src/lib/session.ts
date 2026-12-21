import "server-only";
import { io } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { SessionTicket } from "@/application/use-cases/accounts";
import { useCases } from "@/composition/container";
import type { User } from "@/domain/accounts/account";

/**
 * Camada de acesso à sessão (DAL): o único lugar da apresentação que lê o cookie.
 * O cookie guarda só um token aleatório; quem é o usuário e quais papéis tem vem sempre do banco.
 */
const SESSION_COOKIE = "kp_session";
/** Guarda, por 10 minutos, o state e o verificador PKCE do login com o Google. */
export const GOOGLE_COOKIE = "kp_google";

/** Usuário da requisição atual, ou nulo. Memorizado por requisição. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await io(); // a validade da sessão depende da hora: nunca entra no HTML estático
  return useCases.sessions.currentUser(token);
});

/** Para páginas que exigem login: manda para a tela de entrar e volta depois. */
export async function requireUser(next: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/conta/entrar?proximo=${encodeURIComponent(next)}`);
  return user;
}

export async function startSession(ticket: SessionTicket): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, ticket.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: ticket.expiresAt,
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  await useCases.sessions.close(store.get(SESSION_COOKIE)?.value);
  store.delete(SESSION_COOKIE);
}

/**
 * Endereço público do site, para links em e-mails e para a volta do Google.
 * Vem do ambiente (SITE_URL, ou o domínio de produção que a Vercel informa), nunca do cabeçalho Host
 * da requisição em produção: assim ninguém faz o e-mail de nova senha apontar para outro site.
 */
export async function siteUrl(): Promise<string> {
  const configured =
    process.env.SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  if (configured) return configured.replace(/\/+$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3100"}`;
}

export const googleRedirectUri = async () => `${await siteUrl()}/conta/google/retorno`;

/** IP de quem pediu, para limitar tentativas de login. */
export async function clientIp(): Promise<string> {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** Só aceita voltar para uma página deste site (evita redirecionamento aberto). */
export function safeNext(next: FormDataEntryValue | string | null | undefined, fallback = "/conta"): string {
  const value = typeof next === "string" ? next : "";
  return value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : fallback;
}
