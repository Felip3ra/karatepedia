import { describe, expect, it } from "vitest";
import {
  GetHistory,
  GetMasterDetails,
  GetPhilosophy,
  GetStyleDetails,
  ListMasters,
  ListStyles,
} from "@/application/use-cases/heritage";
import { GetBodyWeapons, GetCompetitionRules, GetVitalPoints, ListSources } from "@/application/use-cases/reference";
import { GetSearchIndex } from "@/application/use-cases/search";
import { GetGrading, GetKihon, GetKumite } from "@/application/use-cases/training";
import { usesWeapon, vitalPointRegion } from "@/domain/glossary/body";
import { lifespan } from "@/domain/heritage/heritage";
import * as repo from "./fakes";

describe("domínio da fase 2", () => {
  it("liga a superfície de contato à arma natural pelo nome ou pela tradução, sem acento", () => {
    const seiken = { romaji: "Seiken", translation: "Punho frontal" };
    expect(usesWeapon("Seiken (os dois primeiros nós dos dedos)", seiken)).toBe(true);
    expect(usesWeapon("punho frontal", seiken)).toBe(true);
    expect(usesWeapon("Uraken", seiken)).toBe(false);
    expect(usesWeapon("Shuto", { romaji: "Shutō", translation: "Mão em espada" })).toBe(true);
    expect(usesWeapon("Enpi", { romaji: "Enpi / Hiji", translation: "Cotovelo" })).toBe(true);
    // "Haitō" não é "Haishu", nem "shutō-uchi" casa com "shutō" grudado em hífen.
    expect(usesWeapon("Haitō", { romaji: "Haishu", translation: "Dorso da mão" })).toBe(false);
  });

  it("dá região a todo ponto vital, e 'outros' só ao que não conhece", () => {
    expect(vitalPointRegion("suigetsu")).toBe("trunk");
    expect(vitalPointRegion("ponto-novo")).toBe("other");
  });

  it("escreve o tempo de vida com '?' quando a data é desconhecida", () => {
    expect(lifespan({ birthYear: 1868, deathYear: 1957 })).toBe("1868–1957");
    expect(lifespan({ birthYear: null, deathYear: 1915 })).toBe("?–1915");
    expect(lifespan({ birthYear: 1931, deathYear: null })).toBe("1931–?");
    expect(lifespan({ birthYear: null, deathYear: null })).toBe("datas incertas");
  });
});

describe("casos de uso da fase 2", () => {
  it("lista os estilos em ordem, com o número de katas de cada um", async () => {
    const styles = await new ListStyles(repo.styles, repo.katas).execute();
    expect(styles[0].slug).toBe("shotokan");
    expect(styles[0].kataCount).toBeGreaterThanOrEqual(26);
  });

  it("monta o estilo com o fundador, as katas em ordem de estudo e a linha do tempo", async () => {
    const shotokan = await new GetStyleDetails(repo.styles, repo.katas, repo.masters, repo.history, repo.citations).execute("shotokan");
    expect(shotokan?.founderMaster?.slug).toBe("funakoshi-gichin");
    expect(shotokan?.katas[0].slug).toBe("heian-shodan");
    expect(shotokan?.timeline.map((e) => e.year)).toEqual([...shotokan!.timeline.map((e) => e.year)].sort((a, b) => a - b));
    expect(await new GetStyleDetails(repo.styles, repo.katas, repo.masters, repo.history, repo.citations).execute("nao-existe")).toBeNull();
  });

  it("agrupa os mestres por geração e liga professores, alunos e estilos fundados", async () => {
    const eras = await new ListMasters(repo.masters).execute();
    expect(eras.flatMap((e) => e.masters)).toHaveLength(29);

    const funakoshi = await new GetMasterDetails(repo.masters, repo.styles, repo.history, repo.citations).execute("funakoshi-gichin");
    expect(funakoshi?.teacherRefs.map((t) => t.slug)).toEqual(["asato-anko", "itosu-anko"]);
    expect(funakoshi?.founded.map((s) => s.slug)).toContain("shotokan");
    expect(funakoshi?.students.length).toBeGreaterThan(0);
  });

  it("ordena a história por ano dentro de cada era e liga mestres e estilos", async () => {
    const history = await new GetHistory(repo.history, repo.masters, repo.styles, repo.citations).execute();
    expect(history.eras.map((e) => e.era)).toEqual(["okinawa", "japan", "modern", "brazil"]);
    expect(history.eras.flatMap((e) => e.events)).toHaveLength(99);
    const linked = history.eras.flatMap((e) => e.events).filter((e) => e.masterSlug);
    expect(linked.every((e) => e.master !== null)).toBe(true);
  });

  it("traz os 5 preceitos do dojo e os 20 de Funakoshi, em ordem", async () => {
    const philosophy = await new GetPhilosophy(repo.precepts, repo.philosophyTopics, repo.citations).execute();
    expect(philosophy.sets.map((s) => s.precepts.length)).toEqual([5, 20, 10]);
    expect(philosophy.sets[1].precepts.map((p) => p.number)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });

  it("liga as katas do exame às páginas do site e mantém o nome das que não têm página", async () => {
    const grading = await new GetGrading(repo.grading, repo.katas, repo.citations).execute();
    const ranks = grading.organizations.flatMap((o) => o.ranks);
    expect(ranks.find((r) => r.rank === "7º kyū")?.katas).toEqual([{ name: "Heian Shodan", slug: "heian-shodan" }]);
    expect(ranks.find((r) => r.rank === "8º kyū")?.katas[0].slug).toBeNull();
  });

  it("resolve técnica e base de cada passo do kihon", async () => {
    const kihon = await new GetKihon(repo.kihon, repo.techniques, repo.citations).execute();
    expect(kihon.drills).toHaveLength(5);
    expect(kihon.drills.flatMap((d) => d.steps).every((s) => s.technique && s.stance)).toBe(true);
  });

  it("liga cada exigência de kumite à forma, exceto quando não há kumite", async () => {
    const kumite = await new GetKumite(repo.kumiteForms, repo.kumiteRequirements, repo.citations).execute();
    expect(kumite.forms[0].slug).toBe("gohon-kumite");
    expect(kumite.requirements[0].form).toBeNull();
    expect(kumite.requirements.filter((r) => r.formSlug !== "nenhum").every((r) => r.form !== null)).toBe(true);
  });

  it("separa as regras por livro e assunto e traz a comparação", async () => {
    const rules = await new GetCompetitionRules(repo.rules, repo.comparisons, repo.kataLists, repo.styles, repo.citations).execute();
    expect(rules.books.map((b) => b.book)).toEqual(["wkf", "jka", "wukf"]);
    expect(rules.books.flatMap((b) => b.topics.flatMap((t) => t.rules))).toHaveLength(25);
    expect(rules.comparisons).toHaveLength(8);
    expect(rules.books.map((b) => b.kataLists.length)).toEqual([0, 0, 8]);
  });

  it("liga as armas naturais às técnicas que as usam", async () => {
    const weapons = await new GetBodyWeapons(repo.glossary, repo.techniques, repo.citations).execute();
    const all = weapons.groups.flatMap((g) => g.weapons);
    expect(all).toHaveLength(26);
    expect(all.find((w) => w.slug === "seiken")?.techniques.map((t) => t.slug)).toContain("oi-zuki");
  });

  it("agrupa os 28 pontos vitais por região, sem sobrar nenhum em 'outros'", async () => {
    const vital = await new GetVitalPoints(repo.glossary, repo.citations).execute();
    expect(vital.regions.flatMap((r) => r.points)).toHaveLength(28);
    expect(vital.regions.map((r) => r.region)).not.toContain("other");
  });

  it("ordena as fontes da mais próxima da origem à complementar", async () => {
    const sources = await new ListSources(repo.sources).execute();
    expect(sources.groups[0].reliability).toBe("primary");
    expect(sources.groups.flatMap((g) => g.sources)).toHaveLength((await repo.sources.list()).length);
  });

  it("inclui estilos e mestres na busca", async () => {
    const index = await new GetSearchIndex(repo.katas, repo.techniques, repo.glossary, repo.styles, repo.masters).execute();
    expect(index.find((e) => e.kind === "master" && e.url === "/mestres/funakoshi-gichin")).toBeDefined();
    expect(index.find((e) => e.kind === "style" && e.url === "/estilos/shotokan")).toBeDefined();
  });
});
