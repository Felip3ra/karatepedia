import {
  changeRole,
  initialRoles,
  isAdmin,
  normalizeEmail,
  SESSION_DAYS,
  validateRegistration,
  type Role,
  type User,
} from "@/domain/accounts/account";
import { fail, ok, type Result } from "@/domain/shared/result";
import type { Clock, PasswordHasher, SessionStore, Tokens, UserRepository } from "../ports/accounts";

export interface SessionTicket {
  readonly token: string;
  readonly expiresAt: Date;
}

const DAY_MS = 86_400_000;
const WRONG_CREDENTIALS = "E-mail ou senha incorretos.";

/** Abre, lê e encerra sessões. O token só existe no cookie; o banco guarda o hash. */
export class Sessions {
  constructor(
    private readonly sessions: SessionStore,
    private readonly users: UserRepository,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async open(userId: string): Promise<SessionTicket> {
    const token = this.tokens.newSecret();
    const expiresAt = new Date(this.clock.now().getTime() + SESSION_DAYS * DAY_MS);
    await this.sessions.create(this.tokens.hash(token), userId, expiresAt);
    return { token, expiresAt };
  }

  async currentUser(token: string | undefined): Promise<User | null> {
    if (!token) return null;
    const userId = await this.sessions.findUserId(this.tokens.hash(token), this.clock.now());
    return userId ? this.users.findById(userId) : null;
  }

  async close(token: string | undefined): Promise<void> {
    if (token) await this.sessions.delete(this.tokens.hash(token));
  }
}

export class Register {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: Tokens,
    private readonly sessions: Sessions,
    private readonly adminEmails: readonly string[],
  ) {}

  async execute(input: { email: string; displayName: string; password: string }): Promise<Result<SessionTicket>> {
    const valid = validateRegistration(input);
    if (!valid.ok) return valid;
    const email = normalizeEmail(input.email);
    if (await this.users.findByEmail(email)) return fail("Já existe uma conta com este e-mail.");
    const id = this.tokens.newId();
    await this.users.create({
      id,
      email,
      displayName: input.displayName.trim(),
      roles: initialRoles(email, this.adminEmails),
      passwordHash: await this.hasher.hash(input.password),
    });
    return ok(await this.sessions.open(id));
  }
}

export class SignIn {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly sessions: Sessions,
  ) {}

  async execute(input: { email: string; password: string }): Promise<Result<SessionTicket>> {
    const user = await this.users.findByEmail(normalizeEmail(input.email));
    if (!user) {
      await this.hasher.hash(input.password); // mesmo custo com ou sem conta: o tempo não revela quem tem cadastro
      return fail(WRONG_CREDENTIALS);
    }
    if (!(await this.hasher.verify(input.password, user.passwordHash))) return fail(WRONG_CREDENTIALS);
    return ok(await this.sessions.open(user.id));
  }
}

export class ListUsers {
  constructor(private readonly users: UserRepository) {}

  async execute(actor: User | null): Promise<Result<readonly User[]>> {
    if (!isAdmin(actor)) return fail(FORBIDDEN);
    const users = await this.users.list();
    return ok([...users].sort((a, b) => a.displayName.localeCompare(b.displayName, "pt-BR")));
  }
}

export class SetUserRole {
  constructor(private readonly users: UserRepository) {}

  async execute(actor: User | null, input: { userId: string; role: Role; enabled: boolean }): Promise<Result> {
    if (!actor || !isAdmin(actor)) return fail(FORBIDDEN);
    const target = await this.users.findById(input.userId);
    if (!target) return fail("Usuário não encontrado.");
    const changed = changeRole(target, input.role, input.enabled, actor.id, await this.users.countWithRole("admin"));
    if (!changed.ok) return changed;
    await this.users.setRoles(target.id, changed.value);
    return ok();
  }
}

export const FORBIDDEN = "Você não tem permissão para esta ação.";
