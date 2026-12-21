import {
  changeRole,
  initialRoles,
  isAdmin,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  SESSION_DAYS,
  validateRegistration,
  type Role,
  type User,
} from "@/domain/accounts/account";
import { fail, ok, type Result } from "@/domain/shared/result";
import type {
  Clock,
  ExternalIdentity,
  IdentityProvider,
  Mailer,
  PasswordHasher,
  PasswordResetStore,
  SessionStore,
  Tokens,
  UserRepository,
} from "../ports/accounts";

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
    if (!user.passwordHash) {
      await this.hasher.hash(input.password);
      return fail(WRONG_CREDENTIALS);
    }
    if (!(await this.hasher.verify(input.password, user.passwordHash))) return fail(WRONG_CREDENTIALS);
    return ok(await this.sessions.open(user.id));
  }
}

/**
 * Entrar com o Google. Procura a conta pelo identificador do Google; se não achar, usa o e-mail
 * (só quando o Google confirma que o e-mail é da pessoa) e liga as duas formas de entrar à mesma conta.
 * Sem conta, cria uma sem senha.
 */
export interface GoogleSignInStart {
  readonly url: string;
  readonly state: string;
  readonly codeVerifier: string;
}

export class SignInWithGoogle {
  constructor(
    private readonly provider: IdentityProvider,
    private readonly users: UserRepository,
    private readonly tokens: Tokens,
    private readonly sessions: Sessions,
    private readonly adminEmails: readonly string[],
  ) {}

  get isAvailable(): boolean {
    return this.provider.isConfigured;
  }

  /** Começo: o endereço do Google e os dois segredos que o navegador guarda até voltar. */
  start(redirectUri: string): GoogleSignInStart | null {
    if (!this.provider.isConfigured) return null;
    const state = this.tokens.newSecret();
    const codeVerifier = this.tokens.newSecret();
    return { url: this.provider.authorizationUrl({ state, codeVerifier, redirectUri }), state, codeVerifier };
  }

  /** Volta do Google: confere o state (contra falsificação) e entra na conta. */
  async finish(input: {
    code: string | null;
    state: string | null;
    expectedState: string | undefined;
    codeVerifier: string | undefined;
    redirectUri: string;
  }): Promise<Result<SessionTicket>> {
    const failed = fail("Não foi possível entrar com o Google. Tente de novo.");
    if (!input.code || !input.state || !input.expectedState || !input.codeVerifier) return failed;
    if (input.state !== input.expectedState) return failed;
    const identity = await this.provider.exchange({
      code: input.code,
      codeVerifier: input.codeVerifier,
      redirectUri: input.redirectUri,
    });
    return identity ? this.signIn(identity) : failed;
  }

  private async signIn(identity: ExternalIdentity): Promise<Result<SessionTicket>> {
    const linked = await this.users.findByGoogleId(identity.subject);
    if (linked) return ok(await this.sessions.open(linked.id));
    if (!identity.emailVerified) return fail("O Google não confirmou este e-mail. Use outra conta ou entre com senha.");
    const email = normalizeEmail(identity.email);
    const existing = await this.users.findByEmail(email);
    if (existing) {
      await this.users.linkGoogle(existing.id, identity.subject);
      return ok(await this.sessions.open(existing.id));
    }
    const id = this.tokens.newId();
    const name = identity.name.trim().slice(0, 80);
    await this.users.create({
      id,
      email,
      displayName: name.length >= 2 ? name : email.split("@")[0],
      roles: initialRoles(email, this.adminEmails),
      passwordHash: null,
      googleId: identity.subject,
    });
    return ok(await this.sessions.open(id));
  }
}

export const RESET_HOURS = 1;

/**
 * Pedido de nova senha. A resposta é sempre a mesma, exista a conta ou não,
 * para o formulário não revelar quem tem cadastro.
 */
export class RequestPasswordReset {
  constructor(
    private readonly users: UserRepository,
    private readonly resets: PasswordResetStore,
    private readonly mailer: Mailer | null,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  /** Sem como enviar e-mail, o site esconde a opção. */
  get isAvailable(): boolean {
    return this.mailer !== null;
  }

  async execute(input: { email: string; siteUrl: string }): Promise<void> {
    if (!this.mailer) return;
    const user = await this.users.findByEmail(normalizeEmail(input.email));
    if (!user) return;
    const token = this.tokens.newSecret();
    await this.resets.create(this.tokens.hash(token), user.id, new Date(this.clock.now().getTime() + RESET_HOURS * 3_600_000));
    const link = `${input.siteUrl}/conta/nova-senha?token=${encodeURIComponent(token)}`;
    await this.mailer.send({
      to: user.email,
      subject: "Karatepedia: criar uma nova senha",
      text: [
        `Olá, ${user.displayName}.`,
        "",
        "Recebemos um pedido para criar uma nova senha na sua conta do Karatepedia.",
        `Abra este link em até ${RESET_HOURS} hora para escolher a nova senha:`,
        link,
        "",
        "Se não foi você, ignore este e-mail: sua senha continua a mesma.",
      ].join("\n"),
    });
  }
}

/** Troca a senha com o link do e-mail. Encerra as outras sessões e abre uma nova. */
export class ResetPassword {
  constructor(
    private readonly users: UserRepository,
    private readonly resets: PasswordResetStore,
    private readonly sessionStore: SessionStore,
    private readonly hasher: PasswordHasher,
    private readonly tokens: Tokens,
    private readonly sessions: Sessions,
    private readonly clock: Clock,
  ) {}

  async execute(input: { token: string; password: string }): Promise<Result<SessionTicket>> {
    if (input.password.length < MIN_PASSWORD_LENGTH)
      return fail(`A senha precisa de pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
    if (input.password.length > MAX_PASSWORD_LENGTH) return fail("A senha é longa demais.");
    const userId = input.token ? await this.resets.consume(this.tokens.hash(input.token), this.clock.now()) : null;
    if (!userId) return fail("Este link não vale mais. Peça um novo na tela de entrar.");
    await this.users.setPasswordHash(userId, await this.hasher.hash(input.password));
    await this.sessionStore.deleteForUser(userId);
    return ok(await this.sessions.open(userId));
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
