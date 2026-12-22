import { describe, expect, it } from "vitest";
import { GetGlossary } from "@/application/use-cases/glossary";
import { GetKataDetails, ListKatas } from "@/application/use-cases/katas";
import { GetTechniqueDetails, ListTechniques } from "@/application/use-cases/techniques";
import { content } from "./content";
import { citations, glossary, kataLists, katas, styles, techniques } from "./fakes";

describe("casos de uso", () => {
  it("lista as katas do Shotokan começando pelas Heian, em ordem", async () => {
    const catalog = await new ListKatas(katas, styles).execute();
    const heian = catalog.groups[0];

    expect(heian.group).toBe("heian");
    expect(heian.katas.filter((k) => k.styleSlug === "shotokan").map((k) => k.slug)).toEqual([
      "heian-shodan",
      "heian-nidan",
      "heian-sandan",
      "heian-yondan",
      "heian-godan",
    ]);
  });

  it("monta a kata com os nomes das técnicas, o kiai, as vizinhas e as fontes", async () => {
    const kata = await new GetKataDetails(katas, techniques, styles, citations, kataLists).execute("heian-shodan");

    expect(kata).not.toBeNull();
    expect(kata!.movements).toHaveLength(21);
    expect(kata!.movements.every((m) => m.technique !== null && m.stance !== null)).toBe(true);
    expect(kata!.kiai).toEqual([9, 17]);
    expect(kata!.previous).toBeNull();
    expect(kata!.next?.slug).toBe("heian-nidan");
    expect(kata!.citations.length).toBeGreaterThan(0);
    expect(kata!.citations.map((c) => c.number)).toEqual(kata!.citations.map((_, i) => i + 1));
  });

  it("devolve nulo para uma kata que não existe", async () => {
    expect(await new GetKataDetails(katas, techniques, styles, citations, kataLists).execute("nao-existe")).toBeNull();
  });

  it("agrupa as técnicas por categoria e mostra em que katas cada uma aparece", async () => {
    const categories = await new ListTechniques(techniques).execute();
    expect(categories.map((c) => c.category)).toContain("geri");

    const oiZuki = await new GetTechniqueDetails(techniques, katas, citations).execute("oi-zuki");
    expect(oiZuki?.usedIn.map((k) => k.slug)).toContain("heian-shodan");
  });

  it("o glossário geral deixa de fora as armas naturais e o kyūsho, que têm página própria", async () => {
    const view = await new GetGlossary(glossary, citations).execute();
    const shown = view.categories.map((c) => c.category);

    expect(shown).toContain("dojo");
    expect(shown).not.toContain("handWeapons");
    expect(shown).not.toContain("vitalPoints");
  });

  it("não repete a mesma fonte com o mesmo trecho na lista de referências", async () => {
    const source = content.sources[0].id;
    const resolved = await citations.resolve([
      { sourceId: source, locator: "p. 1" },
      { sourceId: source, locator: "p. 1" },
      { sourceId: source, locator: "p. 2" },
    ]);
    expect(resolved).toHaveLength(2);
  });
});
