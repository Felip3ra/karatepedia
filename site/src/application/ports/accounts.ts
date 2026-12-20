import type { Role, User } from "@/domain/accounts/account";

export interface UserRecord extends User {
  readonly passwordHash: string;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<User | null>;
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
