import { canReview, isAdmin, isStaff, ROLES, type User } from "@/domain/accounts/account";
import { createReport, resolveReport, type ErrorReport, type ReportableType, type ReportStatus } from "@/domain/editorial/error-report";
import type { KataMovement } from "@/domain/katas/kata";
import { fail, ok, type Result } from "@/domain/shared/result";
import { describeContent } from "../editorial/describe";
import type { Clock, Tokens, UserRepository } from "../ports/accounts";
import type { ContentEditor } from "../ports/editorial";
import type { ErrorReportRepository, ReviewerInvite, ReviewerInviteStore } from "../ports/reviewing";
import { FORBIDDEN } from "./accounts";

/** Qualquer leitor avisa um erro, com ou sem conta. Quem tem conta assina com o nome dela. */
export class ReportError {
  constructor(
    private readonly content: Pick<ContentEditor, "findBySlug">,
    private readonly reports: ErrorReportRepository,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(
    actor: User | null,
    input: { type: ReportableType; slug: string; movement: number | null; text: string; name: string | null },
  ): Promise<Result> {
    const row = await this.content.findBySlug(input.type, input.slug);
    if (!row) return fail("Conteúdo não encontrado.");
    const movements = ((row.movements as readonly KataMovement[] | undefined) ?? []).map((m) => m.number);
    const report = createReport(
      { contentType: input.type, contentSlug: input.slug, contentTitle: describeContent(input.type, row).title, movement: input.movement, movements },
      { id: this.tokens.newId(), text: input.text, reporterName: actor?.displayName ?? input.name, at: this.clock.now() },
    );
    if (!report.ok) return report;
    await this.reports.add(report.value);
    return ok();
  }
}

export class ListErrorReports {
  constructor(private readonly reports: ErrorReportRepository) {}

  async execute(actor: User | null, filter: { status?: ReportStatus }): Promise<Result<readonly ErrorReport[]>> {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    return ok(await this.reports.list({ status: filter.status, take: 200 }));
  }
}

export class ResolveErrorReport {
  constructor(
    private readonly reports: ErrorReportRepository,
    private readonly clock: Clock,
  ) {}

  async execute(actor: User | null, input: { id: string; status: Exclude<ReportStatus, "open"> }): Promise<Result> {
    if (!actor || !isStaff(actor)) return fail(FORBIDDEN);
    const report = await this.reports.find(input.id);
    if (!report) return fail("Aviso não encontrado.");
    const resolved = resolveReport(report, input.status, actor.displayName, this.clock.now());
    if (!resolved.ok) return resolved;
    await this.reports.update(resolved.value);
    return ok();
  }
}

export const REVIEWER_INVITE_DAYS = 14;
const INVALID_INVITE = "Este convite não vale mais. Peça outro a quem mandou o link.";

/** Só o administrador convida: aceitar o convite dá o papel de revisor. */
export class CreateReviewerInvite {
  constructor(
    private readonly invites: ReviewerInviteStore,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  /** Devolve o código do convite. Só o hash fica guardado: o link aparece uma vez. */
  async execute(actor: User | null): Promise<Result<string>> {
    if (!actor || !isAdmin(actor)) return fail(FORBIDDEN);
    const token = this.tokens.newSecret();
    const expiresAt = new Date(this.clock.now().getTime() + REVIEWER_INVITE_DAYS * 86_400_000);
    await this.invites.create(this.tokens.hash(token), { createdBy: actor.displayName, expiresAt });
    return ok(token);
  }
}

export class GetReviewerInvite {
  constructor(
    private readonly invites: ReviewerInviteStore,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(token: string): Promise<Result<ReviewerInvite>> {
    const invite = await this.invites.find(this.tokens.hash(token), this.clock.now());
    return invite ? ok(invite) : fail(INVALID_INVITE);
  }
}

export class AcceptReviewerInvite {
  constructor(
    private readonly invites: ReviewerInviteStore,
    private readonly users: Pick<UserRepository, "setRoles">,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(actor: User | null, token: string): Promise<Result> {
    if (!actor) return fail("Entre na sua conta para aceitar o convite.");
    if (canReview(actor)) return ok(); // o convite continua valendo para quem precisa dele
    if (!(await this.invites.consume(this.tokens.hash(token), this.clock.now()))) return fail(INVALID_INVITE);
    await this.users.setRoles(actor.id, ROLES.filter((r) => r === "reviewer" || actor.roles.includes(r)));
    return ok();
  }
}
