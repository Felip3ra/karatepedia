import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Database } from "./client";
import { glossaryTerms, katas, sources, styles, techniques } from "./schema";

const CONTENT_DIR = path.join(process.cwd(), "data", "content");

async function load<T>(name: string): Promise<T[]> {
  return JSON.parse(await readFile(path.join(CONTENT_DIR, `${name}.json`), "utf8")) as T[];
}

/**
 * Carrega o conteúdo versionado em data/content no banco. Só insere o que falta (pelo id),
 * para nunca sobrescrever o que já foi editado no banco.
 */
export async function seedContent(db: Database): Promise<void> {
  await db.insert(sources).values(await load<typeof sources.$inferInsert>("sources")).onConflictDoNothing();
  await db.insert(styles).values(await load<typeof styles.$inferInsert>("styles")).onConflictDoNothing();
  await db.insert(techniques).values(await load<typeof techniques.$inferInsert>("techniques")).onConflictDoNothing();
  await db.insert(katas).values(await load<typeof katas.$inferInsert>("katas")).onConflictDoNothing();
  await db
    .insert(glossaryTerms)
    .values(await load<typeof glossaryTerms.$inferInsert>("glossary"))
    .onConflictDoNothing();
}
