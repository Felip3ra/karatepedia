import { and, eq, gt, sql } from "drizzle-orm";
import type { PasswordResetStore, SessionStore, UserRecord, UserRepository } from "@/application/ports/accounts";
import type { Role, User } from "@/domain/accounts/account";
import type { Database } from "../db/client";
import { passwordResets, sessions, users } from "../db/schema";

type Connect = () => Promise<Database>;

const publicColumns = { id: users.id, email: users.email, displayName: users.displayName, roles: users.roles };

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: Connect) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const [row] = await (await this.db())
      .select({ ...publicColumns, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return row ?? null;
  }

  async findById(id: string): Promise<User | null> {
    const [row] = await (await this.db()).select(publicColumns).from(users).where(eq(users.id, id)).limit(1);
    return row ?? null;
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    const [row] = await (await this.db()).select(publicColumns).from(users).where(eq(users.googleId, googleId)).limit(1);
    return row ?? null;
  }

  async linkGoogle(id: string, googleId: string): Promise<void> {
    await (await this.db()).update(users).set({ googleId }).where(eq(users.id, id));
  }

  async setPasswordHash(id: string, passwordHash: string): Promise<void> {
    await (await this.db()).update(users).set({ passwordHash }).where(eq(users.id, id));
  }

  async list(): Promise<readonly User[]> {
    return (await this.db()).select(publicColumns).from(users);
  }

  async create(user: UserRecord): Promise<void> {
    await (await this.db()).insert(users).values({ ...user, roles: [...user.roles] });
  }

  async setRoles(id: string, roles: readonly Role[]): Promise<void> {
    await (await this.db()).update(users).set({ roles: [...roles] }).where(eq(users.id, id));
  }

  async countWithRole(role: Role): Promise<number> {
    const [row] = await (await this.db())
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(sql`${users.roles} @> ${JSON.stringify([role])}::jsonb`);
    return row?.count ?? 0;
  }
}

export class DrizzleSessionStore implements SessionStore {
  constructor(private readonly db: Connect) {}

  async create(tokenHash: string, userId: string, expiresAt: Date): Promise<void> {
    await (await this.db()).insert(sessions).values({ tokenHash, userId, expiresAt });
  }

  async findUserId(tokenHash: string, now: Date): Promise<string | null> {
    const [row] = await (await this.db())
      .select({ userId: sessions.userId })
      .from(sessions)
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
      .limit(1);
    return row?.userId ?? null;
  }

  async delete(tokenHash: string): Promise<void> {
    await (await this.db()).delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }

  async deleteForUser(userId: string): Promise<void> {
    await (await this.db()).delete(sessions).where(eq(sessions.userId, userId));
  }
}

export class DrizzlePasswordResetStore implements PasswordResetStore {
  constructor(private readonly db: Connect) {}

  async create(tokenHash: string, userId: string, expiresAt: Date): Promise<void> {
    const db = await this.db();
    await db.delete(passwordResets).where(eq(passwordResets.userId, userId)); // só o último link vale
    await db.insert(passwordResets).values({ tokenHash, userId, expiresAt });
  }

  async consume(tokenHash: string, now: Date): Promise<string | null> {
    const [row] = await (await this.db())
      .delete(passwordResets)
      .where(eq(passwordResets.tokenHash, tokenHash))
      .returning({ userId: passwordResets.userId, expiresAt: passwordResets.expiresAt });
    return row && row.expiresAt > now ? row.userId : null;
  }
}
