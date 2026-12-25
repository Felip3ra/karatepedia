import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/infrastructure/db/client";
import * as schema from "@/infrastructure/db/schema";
import { seedContent } from "@/infrastructure/db/seed";

const { katas, masters, sources, styles } = schema;

describe("história das katas e biografias dos mestres", () => {
  let db: Database;

  beforeAll(async () => {
    const pglite = drizzle(new PGlite(), { schema });
    await migrate(pglite, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    db = pglite as unknown as Database;
    await seedContent(db);
  }, 60_000);

  it("toda kata do Shotokan explica o nome e a origem", async () => {
    const [shotokan] = await db.select().from(styles).where(eq(styles.slug, "shotokan"));
    const rows = await db.select().from(katas).where(eq(katas.styleId, shotokan.id));
    expect(rows).toHaveLength(26);
    expect(rows.filter((k) => !k.meaning || k.origin.length === 0).map((k) => k.slug)).toEqual([]);
  });

  it("todo mestre tem biografia, e toda citação aponta para uma fonte que existe", async () => {
    const ids = new Set((await db.select().from(sources)).map((s) => s.id));
    const [kataRows, masterRows] = await Promise.all([db.select().from(katas), db.select().from(masters)]);
    expect(masterRows.filter((m) => m.biography.length === 0).map((m) => m.slug)).toEqual([]);
    const cited = [...kataRows, ...masterRows].flatMap((r) => r.citations.map((c) => c.sourceId));
    expect(cited.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("num banco antigo, preenche o que está vazio e não toca no que já foi editado", async () => {
    const [before] = await db.select().from(katas).where(eq(katas.slug, "unsu"));
    const own = before.citations.slice(0, 1);
    await db.update(katas).set({ meaning: null, origin: [], debate: null, formerName: null, description: "Texto do editor", citations: own }).where(eq(katas.slug, "unsu"));
    await db.update(katas).set({ meaning: "Editado" }).where(eq(katas.slug, "jion"));
    await db.update(masters).set({ biography: [] }).where(eq(masters.slug, "itosu-anko"));
    await db.update(masters).set({ biography: [{ title: "Minha versão", text: "Texto" }] }).where(eq(masters.slug, "asato-anko"));

    await seedContent(db);

    const [unsu] = await db.select().from(katas).where(eq(katas.slug, "unsu"));
    expect(unsu).toMatchObject({ meaning: before.meaning, origin: before.origin, description: "Texto do editor" });
    expect(unsu.citations).toHaveLength(before.citations.length);
    expect((await db.select().from(katas).where(eq(katas.slug, "jion")))[0].meaning).toBe("Editado");
    expect((await db.select().from(masters).where(eq(masters.slug, "itosu-anko")))[0].biography.length).toBeGreaterThan(0);
    expect((await db.select().from(masters).where(eq(masters.slug, "asato-anko")))[0].biography).toHaveLength(1);
  });

  it("num banco antigo, troca a sequência que ninguém editou e respeita a editada e a revisada", async () => {
    const find = async (slug: string) => (await db.select().from(katas).where(eq(katas.slug, slug)))[0];
    const set = (slug: string, values: Partial<typeof katas.$inferInsert>) => db.update(katas).set(values).where(eq(katas.slug, slug));
    const [sochin, wankan] = [await find("sochin"), await find("wankan")];
    const edited = wankan.movements.slice(0, 3);
    await set("sochin", { movements: [], citations: [] });
    await set("wankan", { movements: edited });
    await set("meikyo", { movements: [], reviewStatus: "reviewed" });

    await seedContent(db);

    expect(await find("sochin")).toMatchObject({ movements: sochin.movements, citations: sochin.citations });
    expect((await find("wankan")).movements).toEqual(edited);
    expect((await find("meikyo")).movements).toEqual([]);
  });
});
