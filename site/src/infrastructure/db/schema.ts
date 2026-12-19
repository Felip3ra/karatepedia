import { integer, jsonb, pgTable, text } from "drizzle-orm/pg-core";
import type { GlossaryCategory } from "@/domain/glossary/glossary-term";
import type { KataGroup, KataMovement } from "@/domain/katas/kata";
import type { ReviewStatus } from "@/domain/shared/review-status";
import type { Citation, JapaneseTerm, Picture, Video } from "@/domain/shared/values";
import type { SourceKind, SourceReliability } from "@/domain/sources/source";
import type { StyleLineage } from "@/domain/styles/style";
import type { TechniqueCategory } from "@/domain/techniques/technique";

/**
 * Cada tabela guarda um agregado. Objetos de valor (termo japonês, imagem, vídeo, citações)
 * e partes do agregado (movimentos da kata) ficam em jsonb, junto da raiz.
 */
const cited = {
  id: text("id").primaryKey(),
  citations: jsonb("citations").$type<Citation[]>().notNull().default([]),
  reviewStatus: text("review_status").$type<ReviewStatus>().notNull().default("draft"),
  picture: jsonb("picture").$type<Picture | null>(),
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
