import { and, eq } from "drizzle-orm";
import type { ExamProgressRepository } from "@/application/ports/repositories";
import type { Database } from "../db/client";
import { examProgress } from "../db/schema";

export class DrizzleExamProgressRepository implements ExamProgressRepository {
  constructor(private readonly db: () => Promise<Database>) {}

  async listDone(userId: string): Promise<readonly string[]> {
    const rows = await (await this.db())
      .select({ itemKey: examProgress.itemKey })
      .from(examProgress)
      .where(eq(examProgress.userId, userId));
    return rows.map((r) => r.itemKey);
  }

  async set(userId: string, itemKey: string, done: boolean): Promise<void> {
    const db = await this.db();
    if (done) await db.insert(examProgress).values({ userId, itemKey }).onConflictDoNothing();
    else await db.delete(examProgress).where(and(eq(examProgress.userId, userId), eq(examProgress.itemKey, itemKey)));
  }
}
