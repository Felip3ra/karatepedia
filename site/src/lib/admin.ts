import "server-only";
import { canReview, isAdmin, isStaff, type User } from "@/domain/accounts/account";
import { requireUser } from "./session";

export type AccessLevel = "staff" | "review" | "admin";

const checks: Record<AccessLevel, (user: User) => boolean> = { staff: isStaff, review: canReview, admin: isAdmin };

/**
 * Para as páginas do painel: sem login, vai para "Entrar"; logado sem o papel, devolve nulo
 * (a página mostra "acesso negado"). Os casos de uso conferem de novo: a página é só a primeira barreira.
 */
export async function requireAccess(path: string, level: AccessLevel = "staff"): Promise<User | null> {
  const user = await requireUser(path);
  return checks[level](user) ? user : null;
}

/** Lê um parâmetro de busca simples (?tipo=kata). */
export const param = (value: string | string[] | undefined): string | undefined =>
  typeof value === "string" && value ? value : undefined;
