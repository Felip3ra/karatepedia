import { canReview, isStaff, type User } from "@/domain/accounts/account";
import {
  CONTENT_TYPES,
  decide,
  type ContentType,
  type EditorialEvent,
  type ReviewDecision,
} from "@/domain/editorial/editorial";
import { findPendingChecks, type PendingCheck } from "@/domain/editorial/pending-checks";
import { REVIEW_STATUSES, type ReviewStatus } from "@/domain/shared/review-status";
import { fail, ok, type Result } from "@/domain/shared/result";
import type { CitationResolver, CitationView } from "../citations";
import { describeContent, type ContentLabel } from "../editorial/describe";
import type { Clock, Tokens } from "../ports/accounts";
import type { ContentCache, ContentRow, EditorialStore } from "../ports/editorial";
import type { CompetitionRuleRepository, HistoryRepository, KataRepository, KumiteFormRepository } from "../ports/repositories";
import { FORBIDDEN } from "./accounts";

export interface ReviewItem extends ContentLabel {
  readonly type: ContentType;
  readonly id: string;
  readonly status: ReviewStatus;
  readonly reviewedBy: string | null;
  readonly citationCount: number;
  readonly lastEvent: EditorialEvent | null;
}

export interface EditorialOverview {
  readonly counts: Readonly<Record<ContentType, Readonly<Record<ReviewStatus, number>>>>;
  readonly totals: Readonly<Record<ReviewStatus, number>>;
  readonly recent: readonly EditorialEvent[];
}

function toItem(type: ContentType, row: ContentRow, lastEvent: EditorialEvent | null): ReviewItem {
  return {
    ...describeContent(type, row),
    type,
    id: row.id,
    status: row.reviewStatus,
    reviewedBy: row.reviewedBy,
    citationCount: row.citations.length,
    lastEvent,
  };
}

const emptyCounts = () => Object.fromEntries(REVIEW_STATUSES.map((s) => [s, 0])) as Record<ReviewStatus, number>;

export class GetEditorialOverview {
  constructor(private readonly store: EditorialStore) {}

  async execute(actor: User | null): Promise<Result<EditorialOverview>> {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    const counts = Object.fromEntries(CONTENT_TYPES.map((t) => [t, emptyCounts()])) as Record<
      ContentType,
      Record<ReviewStatus, number>
    >;
    const totals = emptyCounts();
    for (const { type, row } of await this.store.listAll()) {
      counts[type][row.reviewStatus]++;
      totals[row.reviewStatus]++;
    }
    return ok({ counts, totals, recent: await this.store.history({ take: 8 }) });
  }
}

export class ListReviewQueue {
  constructor(private readonly store: EditorialStore) {}

  async execute(
    actor: User | null,
    filter: { type?: ContentType; status?: ReviewStatus },
  ): Promise<Result<readonly ReviewItem[]>> {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    const [rows, events] = await Promise.all([this.store.listAll(), this.store.history({ take: 500 })]);
    const last = new Map<string, EditorialEvent>();
    for (const e of events) if (!last.has(`${e.contentType}:${e.contentId}`)) last.set(`${e.contentType}:${e.contentId}`, e);
    return ok(
      rows
        .filter(({ type, row }) => (!filter.type || type === filter.type) && (!filter.status || row.reviewStatus === filter.status))
        .map(({ type, row }) => toItem(type, row, last.get(`${type}:${row.id}`) ?? null))
        .sort(
          (a, b) =>
            CONTENT_TYPES.indexOf(a.type) - CONTENT_TYPES.indexOf(b.type) || a.title.localeCompare(b.title, "pt-BR"),
        ),
    );
  }
}

export class GetReviewItem {
  constructor(
    private readonly store: EditorialStore,
    private readonly citations: CitationResolver,
  ) {}

  async execute(
    actor: User | null,
    type: ContentType,
    id: string,
  ): Promise<
    Result<{ item: ReviewItem; history: readonly EditorialEvent[]; citations: readonly CitationView[] } | null>
  > {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    const row = await this.store.find(type, id);
    if (!row) return ok(null);
    const history = await this.store.history({ type, contentId: id, take: 100 });
    const citations = await this.citations.resolve(row.citations);
    return ok({ item: toItem(type, row, history[0] ?? null), history, citations });
  }
}

export class ReviewContent {
  constructor(
    private readonly store: EditorialStore,
    private readonly cache: ContentCache,
    private readonly tokens: Tokens,
    private readonly clock: Clock,
  ) {}

  async execute(
    actor: User | null,
    input: { type: ContentType; id: string; decision: ReviewDecision; comment: string | null },
  ): Promise<Result> {
    const allowed = input.decision === "submit" ? isStaff(actor) : canReview(actor);
    if (!actor || !allowed) return fail(FORBIDDEN);
    const row = await this.store.find(input.type, input.id);
    if (!row) return fail("Conteúdo não encontrado.");
    const decided = decide(row, input.decision, actor.displayName, input.comment);
    if (!decided.ok) return decided;
    await this.store.saveReview(input.type, row.id, decided.value.state, {
      id: this.tokens.newId(),
      contentType: input.type,
      contentId: row.id,
      contentTitle: describeContent(input.type, row).title,
      action: decided.value.action,
      resultingStatus: decided.value.state.reviewStatus,
      userName: actor.displayName,
      at: this.clock.now(),
      comment: input.comment?.trim() || null,
    });
    this.cache.invalidate();
    return ok();
  }
}

export class ListEditorialHistory {
  constructor(private readonly store: EditorialStore) {}

  async execute(actor: User | null, filter: { type?: ContentType }): Promise<Result<readonly EditorialEvent[]>> {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    return ok(await this.store.history({ type: filter.type, take: 200 }));
  }
}

export class ListPendingChecks {
  constructor(
    private readonly katas: KataRepository,
    private readonly rules: CompetitionRuleRepository,
    private readonly kumiteForms: KumiteFormRepository,
    private readonly history: HistoryRepository,
  ) {}

  async execute(actor: User | null): Promise<Result<readonly PendingCheck[]>> {
    if (!isStaff(actor)) return fail(FORBIDDEN);
    const [katas, rules, kumiteForms, history] = await Promise.all([
      this.katas.list(),
      this.rules.list(),
      this.kumiteForms.list(),
      this.history.list(),
    ]);
    return ok(findPendingChecks({ katas, rules, kumiteForms, history }));
  }
}
