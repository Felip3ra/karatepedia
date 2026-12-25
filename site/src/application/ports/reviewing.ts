import type { ErrorReport, ReportStatus } from "@/domain/editorial/error-report";

export interface ErrorReportRepository {
  add(report: ErrorReport): Promise<void>;
  find(id: string): Promise<ErrorReport | null>;
  update(report: ErrorReport): Promise<void>;
  /** Os mais novos primeiro. */
  list(filter: { status?: ReportStatus; take: number }): Promise<readonly ErrorReport[]>;
}

export interface ReviewerInvite {
  readonly createdBy: string;
  readonly expiresAt: Date;
}

/** Convites para revisor: o link leva um código aleatório; o banco guarda só o hash, com validade e uso único. */
export interface ReviewerInviteStore {
  create(tokenHash: string, invite: ReviewerInvite): Promise<void>;
  find(tokenHash: string, now: Date): Promise<ReviewerInvite | null>;
  /** Apaga o convite e diz se ele ainda valia. */
  consume(tokenHash: string, now: Date): Promise<boolean>;
}
