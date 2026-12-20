import { fail, ok, type Result } from "../shared/result";

/**
 * Papéis da equipe editorial.
 * - admin: gerencia usuários e papéis (e pode tudo).
 * - reviewer: faixa preta que aprova ou devolve conteúdo.
 * - editor: escreve e envia para revisão.
 */
export const ROLES = ["admin", "reviewer", "editor"] as const;
export type Role = (typeof ROLES)[number];

export interface User {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly roles: readonly Role[];
}

export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 200;
export const SESSION_DAYS = 30;

export const isStaff = (user: Pick<User, "roles"> | null): boolean => !!user && user.roles.length > 0;
export const canReview = (user: Pick<User, "roles"> | null): boolean =>
  !!user && (user.roles.includes("reviewer") || user.roles.includes("admin"));
export const isAdmin = (user: Pick<User, "roles"> | null): boolean => !!user && user.roles.includes("admin");

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateRegistration(input: { email: string; displayName: string; password: string }): Result {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(input.email))) return fail("Informe um e-mail válido.");
  const name = input.displayName.trim();
  if (name.length < 2 || name.length > 80) return fail("Informe seu nome (de 2 a 80 letras).");
  if (input.password.length < MIN_PASSWORD_LENGTH)
    return fail(`A senha precisa de pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
  if (input.password.length > MAX_PASSWORD_LENGTH) return fail("A senha é longa demais.");
  return ok();
}

/**
 * Liga ou desliga um papel. Ninguém tira o próprio acesso de administrador,
 * e o site nunca fica sem administrador.
 */
export function changeRole(
  target: User,
  role: Role,
  enabled: boolean,
  actorId: string,
  adminCount: number,
): Result<readonly Role[]> {
  if (role === "admin" && !enabled && target.roles.includes("admin")) {
    if (target.id === actorId) return fail("Você não pode remover o seu próprio acesso de administrador.");
    if (adminCount <= 1) return fail("É preciso manter pelo menos um administrador.");
  }
  const roles = enabled ? [...new Set([...target.roles, role])] : target.roles.filter((r) => r !== role);
  return ok(ROLES.filter((r) => roles.includes(r)));
}

/** Papéis iniciais: quem está na lista de administradores (variável ADMIN_EMAILS) já entra como admin. */
export function initialRoles(email: string, adminEmails: readonly string[]): readonly Role[] {
  return adminEmails.map(normalizeEmail).includes(normalizeEmail(email)) ? ["admin"] : [];
}
