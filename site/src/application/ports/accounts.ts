import type { Role, User } from "@/domain/accounts/account";

export interface UserRecord extends User {
  /** Nulo para quem só entra pelo Google (ainda não definiu senha). */
  readonly passwordHash: string | null;
  readonly googleId?: string | null;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<User | null>;
  findByGoogleId(googleId: string): Promise<User | null>;
  linkGoogle(id: string, googleId: string): Promise<void>;
  setPasswordHash(id: string, passwordHash: string): Promise<void>;
  list(): Promise<readonly User[]>;
  create(user: UserRecord): Promise<void>;
  setRoles(id: string, roles: readonly Role[]): Promise<void>;
  countWithRole(role: Role): Promise<number>;
}

/** Sessões no servidor: o navegador guarda só um token aleatório; o banco guarda o hash dele. */
export interface SessionStore {
  create(tokenHash: string, userId: string, expiresAt: Date): Promise<void>;
  findUserId(tokenHash: string, now: Date): Promise<string | null>;
  delete(tokenHash: string): Promise<void>;
  deleteForUser(userId: string): Promise<void>;
}

/** Pedidos de nova senha: o link leva um token aleatório; o banco guarda só o hash, com validade e uso único. */
export interface PasswordResetStore {
  create(tokenHash: string, userId: string, expiresAt: Date): Promise<void>;
  /** Devolve o usuário e apaga o pedido (uso único), se ainda valer. */
  consume(tokenHash: string, now: Date): Promise<string | null>;
}

export interface Mail {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
}

export interface Mailer {
  send(mail: Mail): Promise<void>;
}

/** Quem a conta Google diz ser, depois de o Google confirmar o login. */
export interface ExternalIdentity {
  readonly subject: string;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly name: string;
}

/** Login com uma conta de fora (Google), no fluxo OAuth 2.0 com PKCE. */
export interface IdentityProvider {
  readonly isConfigured: boolean;
  authorizationUrl(input: { state: string; codeVerifier: string; redirectUri: string }): string;
  /** Troca o código da volta pela identidade confirmada; nulo se o provedor recusar. */
  exchange(input: { code: string; codeVerifier: string; redirectUri: string }): Promise<ExternalIdentity | null>;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

/** Identificadores e segredos aleatórios. */
export interface Tokens {
  newId(): string;
  newSecret(): string;
  hash(secret: string): string;
}

export interface Clock {
  now(): Date;
}
