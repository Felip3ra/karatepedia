import { describe, expect, it } from "vitest";
import { GetBunkaiPage, GetKataBunkai } from "@/application/use-cases/bunkai";
import { BUNKAI_KINDS, movementsLabel } from "@/domain/katas/bunkai";
import { content } from "./content";
import * as repo from "./fakes";

describe("conteúdo do bunkai", () => {
  const sources = new Map(content.sources.map((s) => [s.id, s]));
  const katas = new Map(content.katas.map((k) => [k.slug, k]));

  it.each(content.bunkai.map((b) => [b.slug, b] as const))("%s tem fonte com link, autor e movimentos que existem", (_, b) => {
    expect(BUNKAI_KINDS).toContain(b.kind);
    expect(b.author).toBeTruthy();
    expect(b.paragraphs.length).toBeGreaterThan(0);
    expect(b.citations.length).toBeGreaterThan(0);
    for (const c of b.citations) expect(sources.get(c.sourceId)?.url, c.sourceId).toBeTruthy();
    if (b.kind === "principle") {
      expect(b.kataSlug).toBeNull();
      expect(b.movements).toEqual([]);
      return;
    }
    const numbers = katas.get(b.kataSlug!)!.movements.map((m) => m.number);
    expect(b.movements.length).toBeGreaterThan(0);
    for (const n of b.movements) expect(numbers).toContain(n);
  });

  it("os movimentos explicados são os que a explicação diz", () => {
    const technique = new Map(content.techniques.map((t) => [t.id, t.slug]));
    const at = (kata: string, n: number) => technique.get(katas.get(kata)!.movements[n - 1].techniqueId);
    const expected: [string, string][] = [
      ["heian-shodan-gedan-barai-queda", "gedan-barai"],
      ["heian-shodan-gedan-barai-chave", "gedan-barai"],
      ["heian-shodan-age-uke", "age-uke"],
      ["heian-shodan-shuto-uke", "shuto-uke"],
      ["heian-nidan-morote-uke", "morote-uke"],
      ["heian-nidan-age-uke", "age-uke"],
      ["heian-sandan-final", "tsukiage"],
      ["heian-yondan-juji-uke", "juji-uke"],
      ["heian-yondan-yoko-geri", "yoko-geri-keage"],
      ["heian-yondan-hiza", "hiza-geri"],
      ["heian-godan-morote-uke", "morote-uke"],
      ["heian-godan-manji", "manji-uke"],
      ["tekki-sandan-furisute", "gedan-furisute"],
    ];
    for (const [slug, wanted] of expected) {
      const b = content.bunkai.find((x) => x.slug === slug)!;
      for (const n of b.movements) expect(at(b.kataSlug!, n), `${slug} nº ${n}`).toBe(wanted);
    }
  });

  it("slugs e ordem não se repetem", () => {
    expect(new Set(content.bunkai.map((b) => b.slug)).size).toBe(content.bunkai.length);
    expect(new Set(content.bunkai.map((b) => b.order)).size).toBe(content.bunkai.length);
  });
});

describe("casos de uso do bunkai", () => {
  it("a kata traz as suas explicações em ordem, com as fontes", async () => {
    const items = await new GetKataBunkai(repo.bunkai, repo.citations).execute("heian-godan");
    expect(items.length).toBeGreaterThan(3);
    expect(items.every((b) => b.kataSlug === "heian-godan" && b.citations[0].source.url)).toBe(true);
    expect(await new GetKataBunkai(repo.bunkai, repo.citations).execute("jion")).toEqual([]);
  });

  it("a página lista os princípios e só as katas explicadas", async () => {
    const page = await new GetBunkaiPage(repo.bunkai, repo.katas, repo.citations).execute();
    expect(page.principles.length).toBeGreaterThan(5);
    expect(page.katas[0].slug).toBe("heian-shodan");
    expect(page.katas.every((k) => k.count > 0)).toBe(true);
  });

  it("junta os movimentos vizinhos no texto", () => {
    expect(movementsLabel([10])).toBe("movimento 10");
    expect(movementsLabel([1, 2])).toBe("movimentos 1 e 2");
    expect(movementsLabel([1, 2, 3, 6])).toBe("movimentos 1 a 3 e 6");
    expect(movementsLabel([1, 3, 6, 12, 14])).toBe("movimentos 1, 3, 6, 12 e 14");
  });
});
