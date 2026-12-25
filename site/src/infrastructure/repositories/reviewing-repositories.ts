import { and, desc, eq, gt } from "drizzle-orm";
import type { ErrorReportRepository, ReviewerInvite, ReviewerInviteStore } from "@/application/ports/reviewing";
import type { ErrorReport, ReportStatus } from "@/domain/editorial/error-report";
import type { Database } from "../db/client";
import { errorReports, reviewerInvites } from "../db/schema";

type Connect = () => Promise<Database>;

export class DrizzleErrorReportRepository implements ErrorReportRepository {
  constructor(private readonly db: Connect) {}

  async add(report: ErrorReport): Promise<void> {
    await (await this.db()).insert(errorReports).values(report);
  }

  async find(id: string): Promise<ErrorReport | null> {
    const [row] = await (await this.db()).select().from(errorReports).where(eq(errorReports.id, id)).limit(1);
    return row ?? null;
  }

  async update({ id, ...fields }: ErrorReport): Promise<void> {
    await (await this.db()).update(errorReports).set(fields).where(eq(errorReports.id, id));
  }

  async list(filter: { status?: ReportStatus; take: number }): Promise<readonly ErrorReport[]> {
    return (await this.db())
      .select()
      .from(errorReports)
      .where(filter.status ? eq(errorReports.status, filter.status) : undefined)
      .orderBy(desc(errorReports.at))
      .limit(filter.take);
  }
}

export class DrizzleReviewerInviteStore implements ReviewerInviteStore {
  constructor(private readonly db: Connect) {}

  async create(tokenHash: string, invite: ReviewerInvite): Promise<void> {
    await (await this.db()).insert(reviewerInvites).values({ tokenHash, ...invite });
  }

  async find(tokenHash: string, now: Date): Promise<ReviewerInvite | null> {
    const [row] = await (await this.db())
      .select({ createdBy: reviewerInvites.createdBy, expiresAt: reviewerInvites.expiresAt })
      .from(reviewerInvites)
      .where(and(eq(reviewerInvites.tokenHash, tokenHash), gt(reviewerInvites.expiresAt, now)))
      .limit(1);
    return row ?? null;
  }

  async consume(tokenHash: string, now: Date): Promise<boolean> {
    const [row] = await (await this.db())
      .delete(reviewerInvites)
      .where(eq(reviewerInvites.tokenHash, tokenHash))
      .returning({ expiresAt: reviewerInvites.expiresAt });
    return !!row && row.expiresAt > now;
  }
}
