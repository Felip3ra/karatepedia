import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

let instance: Promise<Database> | undefined;

/**
 * Conexão única por processo.
 * - Com DATABASE_URL (Vercel + Neon, ou um Postgres local): conecta ao banco real.
 * - Sem DATABASE_URL (desenvolvimento): sobe um Postgres em memória (PGlite) com o conteúdo de data/content.
 * Se a abertura falhar, a falha não fica guardada: a próxima chamada tenta de novo.
 */
export function getDatabase(): Promise<Database> {
  instance ??= open().catch((error: unknown) => {
    instance = undefined;
    throw error;
  });
  return instance;
}

function open(): Promise<Database> {
  return process.env.DATABASE_URL ? connect(process.env.DATABASE_URL) : startInMemory();
}

async function connect(url: string): Promise<Database> {
  const [{ drizzle }, { default: postgres }] = await Promise.all([
    import("drizzle-orm/postgres-js"),
    import("postgres"),
  ]);
  return drizzle(postgres(url, { prepare: false, max: 5 }), { schema }) as unknown as Database;
}

async function startInMemory(): Promise<Database> {
  const [{ PGlite }, { drizzle }, { migrate }, { seedContent }] = await Promise.all([
    import("@electric-sql/pglite"),
    import("drizzle-orm/pglite"),
    import("drizzle-orm/pglite/migrator"),
    import("./seed"),
  ]);
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  const database = db as unknown as Database;
  await seedContent(database);
  return database;
}
