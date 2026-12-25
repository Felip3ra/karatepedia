import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { Citation } from "@/domain/shared/values";
import type { Database } from "./client";
import * as schema from "./schema";

const CONTENT_DIR = path.join(process.cwd(), "data", "content");

/** Cada arquivo de data/content e a tabela que ele preenche, na ordem das dependências. */
const FILES: readonly (readonly [string, PgTable])[] = [
  ["sources", schema.sources],
  ["styles", schema.styles],
  ["techniques", schema.techniques],
  ["katas", schema.katas],
  ["bunkai", schema.bunkai],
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
  ["competition-kata-lists", schema.competitionKataLists],
  ["rule-comparisons", schema.ruleComparisons],
];

/**
 * Carrega o conteúdo versionado em data/content no banco. Só insere o que falta (pelo id),
 * para nunca sobrescrever o que já foi editado no banco.
 */
export async function seedContent(db: Database): Promise<void> {
  for (const [file, table] of FILES) {
    const rows = await read<Record<string, unknown>>(file);
    if (rows.length > 0) await db.insert(table).values(rows).onConflictDoNothing();
  }
  await fillNewTexts(db);
  await replaceSupersededKatas(db);
}

const mergeCitations = (current: readonly Citation[], added: readonly Citation[]) => [
  ...current,
  ...added.filter((a) => !current.some((c) => c.sourceId === a.sourceId && c.locator === a.locator)),
];

/**
 * Os textos de história chegaram depois das primeiras cargas: num banco que já existia, as linhas estão lá
 * com esses campos vazios. Preenche só as que continuam vazias, junto das fontes que as sustentam.
 */
async function fillNewTexts(db: Database): Promise<void> {
  const { katas, masters } = schema;
  const kataFile = new Map((await read<typeof katas.$inferSelect>("katas")).map((k) => [k.id, k]));
  for (const row of await db.select().from(katas)) {
    const file = kataFile.get(row.id);
    if (!file?.meaning || row.meaning || row.origin.length > 0 || row.debate) continue;
    const { formerName, meaning, origin, debate } = file;
    await db
      .update(katas)
      .set({ formerName, meaning, origin, debate, citations: mergeCitations(row.citations, file.citations) })
      .where(eq(katas.id, row.id));
  }

  const masterFile = new Map((await read<typeof masters.$inferSelect>("masters")).map((m) => [m.id, m]));
  for (const row of await db.select().from(masters)) {
    const file = masterFile.get(row.id);
    if (!file?.biography?.length || row.biography.length > 0) continue;
    await db
      .update(masters)
      .set({ biography: file.biography, citations: mergeCitations(row.citations, file.citations) })
      .where(eq(masters.id, row.id));
  }
}

/** Impressão digital de um valor. O jsonb não guarda a ordem das chaves, então elas entram ordenadas. */
export function fingerprint(value: unknown): string {
  const sorted = (_: string, v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v;
  return createHash("sha256").update(JSON.stringify(value, sorted)).digest("hex").slice(0, 16);
}

/**
 * Passos a passo novos ou corrigidos de katas que já estavam no banco. O arquivo kata-superseded guarda a impressão
 * digital do que já foi publicado: se o campo no banco é igual a uma delas, ninguém o editou e ele pode ser trocado.
 * Uma kata editada no site ou já revisada por um sensei fica como está.
 */
async function replaceSupersededKatas(db: Database): Promise<void> {
  const { katas } = schema;
  const superseded = JSON.parse(await readFile(path.join(CONTENT_DIR, "kata-superseded.json"), "utf8")) as Record<string, Partial<Record<"description" | "movementCount" | "movements", string[]>>>;
  const files = new Map((await read<typeof katas.$inferSelect>("katas")).map((k) => [k.id, k]));
  for (const row of await db.select().from(katas)) {
    const file = files.get(row.id);
    const old = superseded[row.slug];
    if (!file || !old || row.reviewStatus === "reviewed") continue;
    const outdated = (key: keyof typeof old) => old[key]?.includes(fingerprint(row[key])) ?? false;
    // A sequência manda: a contagem e o texto falam dela e não mudam sozinhos.
    if (!outdated("movements")) continue;
    await db
      .update(katas)
      .set({
        movements: file.movements,
        movementCount: outdated("movementCount") ? file.movementCount : row.movementCount,
        description: outdated("description") ? file.description : row.description,
        citations: mergeCitations(row.citations, file.citations),
      })
      .where(eq(katas.id, row.id));
  }
}

async function read<T>(file: string): Promise<T[]> {
  return JSON.parse(await readFile(path.join(CONTENT_DIR, `${file}.json`), "utf8")) as T[];
}
