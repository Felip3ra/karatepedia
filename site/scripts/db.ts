/**
 * Prepara o Postgres de verdade (Neon na Vercel, ou um local): aplica as migrações e carrega o conteúdo.
 * Uso: DATABASE_URL=... npm run db:setup
 *
 * Com --if-configured (o build da Vercel), só avisa e segue quando DATABASE_URL não existe,
 * para o build funcionar também sem banco (o site usa então o Postgres em memória).
 */
import "dotenv/config";
import path from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import type { Database } from "../src/infrastructure/db/client";
import * as schema from "../src/infrastructure/db/schema";
import { seedContent } from "../src/infrastructure/db/seed";

async function main() {
  // Migrações pedem conexão direta; a integração Neon da Vercel a oferece em DATABASE_URL_UNPOOLED.
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) {
    if (process.argv.includes("--if-configured")) {
      console.log("Sem DATABASE_URL: pulando a preparação do banco.");
      return;
    }
    throw new Error("Defina DATABASE_URL com a conexão do Postgres.");
  }

  const client = postgres(url, { max: 1 });
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  await seedContent(db as unknown as Database);
  await client.end();
  console.log("Banco pronto: migrações aplicadas e conteúdo carregado.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
