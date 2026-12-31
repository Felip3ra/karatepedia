import { and, desc, eq, type SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { ContentEditor, ContentRow, EditorialStore, SourceWriter } from "@/application/ports/editorial";
import type { ContentType, EditableType, EditorialEvent, ReviewState } from "@/domain/editorial/editorial";
import type { Source } from "@/domain/sources/source";
import type { Database } from "../db/client";
import * as t from "../db/schema";

type Connect = () => Promise<Database>;

/** Cada tipo de conteúdo e a sua tabela. Todas têm id, citações, estado de revisão e revisor. */
const TABLES = {
  kata: t.katas,
  technique: t.techniques,
  bunkai: t.bunkai,
  kihon: t.kihonDrills,
  master: t.masters,
  style: t.styles,
  history: t.historyEvents,
  precept: t.precepts,
  philosophyTopic: t.philosophyTopics,
  grading: t.gradingRanks,
  glossary: t.glossaryTerms,
  competition: t.competitionRules,
  comparison: t.ruleComparisons,
  kumite: t.kumiteForms,
  kumiteRequirement: t.kumiteRequirements,
} satisfies Record<ContentType, PgTable>;

type CitedTable = (typeof TABLES)[ContentType];
type SluggedTable = (typeof TABLES)[EditableType];

const reviewColumns = (state: ReviewState) => ({
  reviewStatus: state.reviewStatus,
  reviewedBy: state.reviewedBy,
  citations: [...state.citations],
});

export class DrizzleEditorialStore implements EditorialStore {
  constructor(private readonly db: Connect) {}

  async listAll(): Promise<readonly { type: ContentType; row: ContentRow }[]> {
    const db = await this.db();
    const groups = await Promise.all(
      (Object.entries(TABLES) as [ContentType, CitedTable][]).map(async ([type, table]) =>
        ((await db.select().from(table as PgTable)) as unknown as ContentRow[]).map((row) => ({ type, row })),
      ),
    );
    return groups.flat();
  }

  async find(type: ContentType, id: string): Promise<ContentRow | null> {
    const table: CitedTable = TABLES[type];
    const [row] = await (await this.db())
      .select()
      .from(table as PgTable)
      .where(eq(table.id, id))
      .limit(1);
    return (row as unknown as ContentRow) ?? null;
  }

  async saveReview(type: ContentType, id: string, state: ReviewState, event: EditorialEvent): Promise<void> {
    const table: CitedTable = TABLES[type];
    await (await this.db()).transaction(async (tx) => {
      await tx.update(table).set(reviewColumns(state)).where(eq(table.id, id));
      await tx.insert(t.editorialEvents).values(event);
    });
  }

  async history(filter: { type?: ContentType; contentId?: string; take: number }): Promise<readonly EditorialEvent[]> {
    const conditions: SQL[] = [];
    if (filter.type) conditions.push(eq(t.editorialEvents.contentType, filter.type));
    if (filter.contentId) conditions.push(eq(t.editorialEvents.contentId, filter.contentId));
    return (await this.db())
      .select()
      .from(t.editorialEvents)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(t.editorialEvents.at))
      .limit(filter.take);
  }
}

export class DrizzleContentEditor implements ContentEditor {
  constructor(private readonly db: Connect) {}

  async findBySlug(type: EditableType, slug: string): Promise<ContentRow | null> {
    const table: SluggedTable = TABLES[type];
    const [row] = await (await this.db())
      .select()
      .from(table as PgTable)
      .where(eq(table.slug, slug))
      .limit(1);
    return (row as unknown as ContentRow) ?? null;
  }

  async save(
    type: EditableType,
    id: string,
    fields: Record<string, unknown>,
    state: ReviewState,
    event: EditorialEvent,
  ): Promise<void> {
    const table: SluggedTable = TABLES[type];
    await (await this.db()).transaction(async (tx) => {
      await tx
        .update(table)
        .set({ ...fields, ...reviewColumns(state) })
        .where(eq(table.id, id));
      await tx.insert(t.editorialEvents).values(event);
    });
  }
}

export class DrizzleSourceWriter implements SourceWriter {
  constructor(private readonly db: Connect) {}

  async create(source: Source): Promise<void> {
    await (await this.db()).insert(t.sources).values(source);
  }
}
