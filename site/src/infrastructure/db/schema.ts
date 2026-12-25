import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import type { Role } from "@/domain/accounts/account";
import type { ContentType, EditorialAction } from "@/domain/editorial/editorial";
import type { ReportableType, ReportStatus } from "@/domain/editorial/error-report";
import type { Invite, Member, Rank, Training } from "@/domain/organizations/organization";
import type { ListedKata, RuleBook, RuleTopic } from "@/domain/competition/competition";
import type { GlossaryCategory } from "@/domain/glossary/glossary-term";
import type { BiographySection, HistoryEra, MasterEra, PhilosophyTopicKind, PreceptSet } from "@/domain/heritage/heritage";
import type { BunkaiKind } from "@/domain/katas/bunkai";
import type { KataGroup, KataMovement } from "@/domain/katas/kata";
import type { ReviewStatus } from "@/domain/shared/review-status";
import type { Citation, JapaneseTerm, Picture, Video } from "@/domain/shared/values";
import type { SourceKind, SourceReliability } from "@/domain/sources/source";
import type { StyleLineage } from "@/domain/styles/style";
import type { TechniqueCategory } from "@/domain/techniques/technique";
import type { KihonStep } from "@/domain/training/training";

/**
 * Cada tabela guarda um agregado. Objetos de valor (termo japonês, imagem, vídeo, citações)
 * e partes do agregado (movimentos da kata) ficam em jsonb, junto da raiz.
 */
const cited = {
  id: text("id").primaryKey(),
  citations: jsonb("citations").$type<Citation[]>().notNull().default([]),
  reviewStatus: text("review_status").$type<ReviewStatus>().notNull().default("draft"),
  picture: jsonb("picture").$type<Picture | null>(),
  reviewedBy: text("reviewed_by"),
};

export const sources = pgTable("sources", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  kind: text("kind").$type<SourceKind>().notNull(),
  reliability: text("reliability").$type<SourceReliability>().notNull(),
  year: integer("year"),
  publisher: text("publisher"),
  url: text("url"),
  notes: text("notes"),
});

export const styles = pgTable("styles", {
  ...cited,
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<JapaneseTerm>().notNull(),
  order: integer("order").notNull(),
  founder: text("founder").notNull(),
  founderSlug: text("founder_slug"),
  lineage: text("lineage").$type<StyleLineage>().notNull(),
  origin: text("origin"),
  description: text("description").notNull(),
  traits: jsonb("traits").$type<string[]>().notNull().default([]),
  kataNote: text("kata_note"),
});

export const techniques = pgTable("techniques", {
  ...cited,
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<JapaneseTerm>().notNull(),
  category: text("category").$type<TechniqueCategory>().notNull(),
  summary: text("summary").notNull(),
  contactSurface: text("contact_surface"),
  styleNote: text("style_note"),
  executionSteps: jsonb("execution_steps").$type<string[]>().notNull().default([]),
  commonErrors: jsonb("common_errors").$type<string[]>().notNull().default([]),
});

export const katas = pgTable("katas", {
  ...cited,
  slug: text("slug").notNull().unique(),
  styleId: text("style_id")
    .notNull()
    .references(() => styles.id),
  name: jsonb("name").$type<JapaneseTerm>().notNull(),
  group: text("group").$type<KataGroup>().notNull(),
  learningOrder: integer("learning_order").notNull(),
  movementCount: integer("movement_count").notNull(),
  embusenShape: text("embusen_shape"),
  description: text("description").notNull(),
  formerName: text("former_name"),
  meaning: text("meaning"),
  origin: jsonb("origin").$type<string[]>().notNull().default([]),
  debate: text("debate"),
  video: jsonb("video").$type<Video | null>(),
  movements: jsonb("movements").$type<KataMovement[]>().notNull().default([]),
});

export const glossaryTerms = pgTable("glossary_terms", {
  ...cited,
  slug: text("slug").notNull().unique(),
  term: jsonb("term").$type<JapaneseTerm>().notNull(),
  category: text("category").$type<GlossaryCategory>().notNull(),
  order: integer("order").notNull(),
  definition: text("definition").notNull(),
  seeAlso: text("see_also"),
});

export const masters = pgTable("masters", {
  ...cited,
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<JapaneseTerm>().notNull(),
  era: text("era").$type<MasterEra>().notNull(),
  order: integer("order").notNull(),
  birthYear: integer("birth_year"),
  deathYear: integer("death_year"),
  birthplace: text("birthplace"),
  role: text("role").notNull(),
  summary: text("summary").notNull(),
  dateNote: text("date_note"),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  biography: jsonb("biography").$type<BiographySection[]>().notNull().default([]),
  teachers: jsonb("teachers").$type<string[]>().notNull().default([]),
});

export const historyEvents = pgTable("history_events", {
  ...cited,
  year: integer("year").notNull(),
  dateLabel: text("date_label"),
  era: text("era").$type<HistoryEra>().notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  masterSlug: text("master_slug"),
  styleSlug: text("style_slug"),
  note: text("note"),
});

export const precepts = pgTable("precepts", {
  ...cited,
  set: text("set").$type<PreceptSet>().notNull(),
  number: integer("number").notNull(),
  japanese: text("japanese").notNull(),
  romaji: text("romaji").notNull(),
  translation: text("translation").notNull(),
  explanation: text("explanation").notNull(),
});

export const philosophyTopics = pgTable("philosophy_topics", {
  ...cited,
  slug: text("slug").notNull().unique(),
  kind: text("kind").$type<PhilosophyTopicKind>().notNull(),
  order: integer("order").notNull(),
  term: jsonb("term").$type<JapaneseTerm>().notNull(),
  summary: text("summary").notNull(),
  paragraphs: jsonb("paragraphs").$type<string[]>().notNull(),
});

export const bunkai = pgTable("bunkai", {
  ...cited,
  slug: text("slug").notNull().unique(),
  kind: text("kind").$type<BunkaiKind>().notNull(),
  order: integer("order").notNull(),
  kataSlug: text("kata_slug"),
  movements: jsonb("movements").$type<number[]>().notNull().default([]),
  title: text("title").notNull(),
  author: text("author").notNull(),
  situation: text("situation"),
  paragraphs: jsonb("paragraphs").$type<string[]>().notNull(),
  note: text("note"),
});

export const gradingRanks = pgTable("grading_ranks", {
  ...cited,
  organization: text("organization").notNull(),
  order: integer("order").notNull(),
  rank: text("rank").notNull(),
  isDan: boolean("is_dan").notNull(),
  katas: jsonb("katas").$type<string[]>().notNull().default([]),
  kumite: text("kumite"),
  notes: text("notes"),
});

export const kihonDrills = pgTable("kihon_drills", {
  ...cited,
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  level: text("level").notNull(),
  order: integer("order").notNull(),
  steps: jsonb("steps").$type<KihonStep[]>().notNull().default([]),
});

export const kumiteForms = pgTable("kumite_forms", {
  ...cited,
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<JapaneseTerm>().notNull(),
  order: integer("order").notNull(),
  summary: text("summary").notNull(),
  points: jsonb("points").$type<string[]>().notNull().default([]),
  note: text("note"),
});

export const kumiteRequirements = pgTable("kumite_requirements", {
  ...cited,
  order: integer("order").notNull(),
  level: text("level").notNull(),
  formSlug: text("form_slug").notNull(),
  attacks: jsonb("attacks").$type<string[]>().notNull().default([]),
  note: text("note"),
});

export const competitionRules = pgTable("competition_rules", {
  ...cited,
  slug: text("slug").notNull().unique(),
  book: text("book").$type<RuleBook>().notNull(),
  topic: text("topic").$type<RuleTopic>().notNull(),
  order: integer("order").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  points: jsonb("points").$type<string[]>().notNull().default([]),
  note: text("note"),
});

export const competitionKataLists = pgTable("competition_kata_lists", {
  ...cited,
  book: text("book").$type<RuleBook>().notNull(),
  styleSlug: text("style_slug").notNull(),
  order: integer("order").notNull(),
  shitei: jsonb("shitei").$type<ListedKata[]>().notNull().default([]),
  sentei: jsonb("sentei").$type<ListedKata[]>().notNull().default([]),
  tokui: jsonb("tokui").$type<ListedKata[]>().notNull().default([]),
});

export const ruleComparisons = pgTable("rule_comparisons", {
  ...cited,
  order: integer("order").notNull(),
  aspect: text("aspect").notNull(),
  wkf: text("wkf").notNull(),
  jka: text("jka").notNull(),
});

// ---------- Contas e fluxo editorial ----------

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  passwordHash: text("password_hash"),
  googleId: text("google_id").unique(),
  roles: jsonb("roles").$type<Role[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** Itens que cada pessoa marcou como dominados na preparação para exame. */
export const examProgress = pgTable(
  "exam_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemKey: text("item_key").notNull(),
    doneAt: timestamp("done_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemKey] })],
);

export const passwordResets = pgTable(
  "password_resets",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("password_resets_user_idx").on(t.userId)],
);

export const editorialEvents = pgTable(
  "editorial_events",
  {
    id: text("id").primaryKey(),
    contentType: text("content_type").$type<ContentType>().notNull(),
    contentId: text("content_id").notNull(),
    contentTitle: text("content_title").notNull(),
    action: text("action").$type<EditorialAction>().notNull(),
    resultingStatus: text("resulting_status").$type<ReviewStatus>().notNull(),
    userName: text("user_name").notNull(),
    at: timestamp("at", { withTimezone: true }).notNull(),
    comment: text("comment"),
  },
  (t) => [index("editorial_events_content_idx").on(t.contentType, t.contentId), index("editorial_events_at_idx").on(t.at)],
);

/** Avisos de erro mandados pelos leitores. */
export const errorReports = pgTable(
  "error_reports",
  {
    id: text("id").primaryKey(),
    contentType: text("content_type").$type<ReportableType>().notNull(),
    contentSlug: text("content_slug").notNull(),
    contentTitle: text("content_title").notNull(),
    movement: integer("movement"),
    text: text("text").notNull(),
    reporterName: text("reporter_name"),
    at: timestamp("at", { withTimezone: true }).notNull(),
    status: text("status").$type<ReportStatus>().notNull().default("open"),
    resolvedBy: text("resolved_by"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("error_reports_status_at_idx").on(t.status, t.at)],
);

/** Convites para revisor: uso único, só o hash do código. */
export const reviewerInvites = pgTable("reviewer_invites", {
  tokenHash: text("token_hash").primaryKey(),
  createdBy: text("created_by").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

// ---------- Organizações ----------

/** Um agregado por linha: membros (com exames), faixas, convites e treinos ficam em jsonb. */
export const organizations = pgTable("organizations", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  acronym: text("acronym").notNull(),
  description: text("description"),
  members: jsonb("members").$type<Member[]>().notNull().default([]),
  ranks: jsonb("ranks").$type<Rank[]>().notNull().default([]),
  invites: jsonb("invites").$type<Invite[]>().notNull().default([]),
  trainings: jsonb("trainings").$type<Training[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
