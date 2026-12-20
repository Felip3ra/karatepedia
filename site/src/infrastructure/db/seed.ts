import { readFile } from "node:fs/promises";
import path from "node:path";
import type { PgTable } from "drizzle-orm/pg-core";
import type { Database } from "./client";
import * as schema from "./schema";

const CONTENT_DIR = path.join(process.cwd(), "data", "content");

/** Cada arquivo de data/content e a tabela que ele preenche, na ordem das dependências. */
const FILES: readonly (readonly [string, PgTable])[] = [
  ["sources", schema.sources],
  ["styles", schema.styles],
  ["techniques", schema.techniques],
  ["katas", schema.katas],
  ["glossary", schema.glossaryTerms],
  ["masters", schema.masters],
  ["history", schema.historyEvents],
  ["precepts", schema.precepts],
  ["philosophy-topics", schema.philosophyTopics],
  ["grading", schema.gradingRanks],
  ["kihon", schema.kihonDrills],
  ["kumite-forms", schema.kumiteForms],
  ["kumite-requirements", schema.kumiteRequirements],
  ["competition-rules", schema.competitionRules],
  ["rule-comparisons", schema.ruleComparisons],
];

/**
 * Carrega o conteúdo versionado em data/content no banco. Só insere o que falta (pelo id),
 * para nunca sobrescrever o que já foi editado no banco.
 */
export async function seedContent(db: Database): Promise<void> {
  for (const [file, table] of FILES) {
    const rows = JSON.parse(await readFile(path.join(CONTENT_DIR, `${file}.json`), "utf8")) as Record<string, unknown>[];
    if (rows.length > 0) await db.insert(table).values(rows).onConflictDoNothing();
  }
}
