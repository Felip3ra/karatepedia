import { describe, expect, it } from "vitest";
import { GetRoulettePool, GetStudyCards } from "@/application/use-cases/study";
import { addDays, answer, boxCounts, dueCards } from "@/domain/study/leitner";
import { generateQuiz, OPTION_COUNT } from "@/domain/study/quiz";
import { shuffle, type Random } from "@/domain/study/random";
import { ALL_PERFORMED, draw, drawWeights, EMPTY_POOL } from "@/domain/study/roulette";
import type { StudyCard } from "@/domain/study/study-card";
import { practiceCounts, trainingStats, weekStreak, type TrainingEntry } from "@/domain/study/training-diary";
import * as repo from "./fakes";

/** Aleatoriedade previsível: uma sequência fixa que se repete. */
function seeded(seed = 7): Random {
  let state = seed;
  return (max) => {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    return state % max;
  };
}

const card = (id: string, deck: StudyCard["deck"] = "glossary"): StudyCard => ({
  id,
  deck,
  term: `termo-${id}`,
  kanji: "字",
  meaning: `significado-${id}`,
  detail: "",
  url: "/glossario",
});

describe("repetição espaçada (Leitner)", () => {
  const today = "2026-12-20";

  it("acertar sobe de caixa e adia; errar volta para a caixa 1 hoje", () => {
    expect(answer(undefined, true, today)).toEqual({ box: 2, due: "2026-12-21" });
    expect(answer({ box: 4, due: today }, true, today)).toEqual({ box: 5, due: "2027-01-03" });
    expect(answer({ box: 5, due: today }, true, today).box).toBe(5);
    expect(answer({ box: 4, due: today }, false, today)).toEqual({ box: 1, due: today });
  });

  it("mostra novas e vencidas, das caixas mais baixas primeiro", () => {
    const cards = ["a", "b", "c", "d"].map((id) => card(id));
    const progress = { a: { box: 3, due: "2026-12-19" }, b: { box: 2, due: "2026-12-25" }, c: { box: 1, due: today } };
    expect(dueCards(cards, progress, today, 10).map((c) => c.id)).toEqual(["d", "c", "a"]);
    expect(boxCounts(cards, progress)).toEqual([1, 1, 1, 1, 0, 0]);
  });

  it("soma dias atravessando o mês e o ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });
});

describe("quiz", () => {
  const cards = [...Array.from({ length: 6 }, (_, i) => card(`g${i}`)), card("k1", "katas"), card("k2", "katas")];

  it("monta perguntas com 4 alternativas distintas, uma certa, do mesmo baralho", () => {
    const questions = generateQuiz(cards, 5, seeded());
    expect(questions).toHaveLength(5);
    for (const q of questions) {
      expect(q.options).toHaveLength(OPTION_COUNT);
      expect(new Set(q.options).size).toBe(OPTION_COUNT);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.deck).toBe("glossary");
      expect(q.options.every((o) => !o.includes("k1") && !o.includes("k2"))).toBe(true);
    }
  });

  it("deixa de fora baralhos com menos de 4 cartas", () => {
    expect(generateQuiz(cards.filter((c) => c.deck === "katas"), 5, seeded())).toEqual([]);
  });

  it("monta quiz com o conteúdo real sem alternativas repetidas", async () => {
    const all = await new GetStudyCards(repo.glossary, repo.techniques, repo.katas, repo.styles).execute();
    const questions = generateQuiz(all, 30, seeded(3));
    expect(questions).toHaveLength(30);
    expect(questions.every((q) => new Set(q.options.map((o) => o.toLowerCase())).size === OPTION_COUNT)).toBe(true);
  });
});

describe("roleta", () => {
  const pool = ["a", "b", "c"].map((slug) => ({ slug }));
  const base = { pool, alreadyDrawn: new Set<string>(), count: 2, practiceCounts: {}, random: seeded() };

  it("sem repetir: sorteia só as que faltam e recomeça quando todas saíram", () => {
    const one = draw("noRepeat", { ...base, alreadyDrawn: new Set(["a", "b"]) });
    expect(one).toEqual({ ok: true, drawn: [{ slug: "c" }], poolWasReset: false });
    const reset = draw("noRepeat", { ...base, alreadyDrawn: new Set(["a", "b", "c"]) });
    expect(reset.ok && reset.poolWasReset).toBe(true);
  });

  it("competição: avisa quando todas já foram apresentadas", () => {
    expect(draw("competition", { ...base, alreadyDrawn: new Set(["a", "b", "c"]) })).toEqual({ ok: false, error: ALL_PERFORMED });
  });

  it("sequência: katas distintas", () => {
    const result = draw("sequence", base);
    expect(result.ok && new Set(result.drawn.map((k) => k.slug)).size).toBe(2);
  });

  it("lista vazia é um erro claro", () => {
    expect(draw("simple", { ...base, pool: [] })).toEqual({ ok: false, error: EMPTY_POOL });
  });

  it("pelo diário: a menos treinada pesa mais e a mais treinada nunca some", () => {
    expect(drawWeights(pool, { a: 3, b: 1 })).toEqual([1, 3, 4]);
  });

  it("embaralhar não perde nem repete itens", () => {
    expect(shuffle([1, 2, 3, 4, 5], seeded()).sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("diário de treino", () => {
  const entry = (date: string, katas: string[] = [], minutes = 60): TrainingEntry => ({
    id: date + katas.join(),
    date,
    minutes,
    focus: katas.length ? ["kata"] : ["kihon"],
    katas,
    intensity: 3,
    notes: null,
  });

  it("conta semanas seguidas; a semana atual sem treino ainda não quebra", () => {
    // 2026-12-20 é domingo; as semanas começam na segunda.
    const entries = [entry("2026-12-15"), entry("2026-12-08"), entry("2026-11-24")];
    expect(weekStreak(entries, "2026-12-20")).toBe(2);
    expect(weekStreak(entries, "2026-12-22")).toBe(2);
    expect(weekStreak(entries, "2026-12-29")).toBe(0);
  });

  it("resume os últimos 30 dias e as katas mais treinadas", () => {
    const entries = [entry("2026-12-19", ["heian-shodan", "heian-shodan"], 90), entry("2026-12-01", ["heian-shodan", "tekki-shodan"]), entry("2026-10-01", [], 45)];
    const stats = trainingStats(entries, "2026-12-20");
    expect(stats.sessionsLast30Days).toBe(2);
    expect(stats.minutesLast30Days).toBe(150);
    expect(stats.kataPractice[0]).toEqual({ slug: "heian-shodan", times: 2, lastPracticed: "2026-12-19" });
    expect(practiceCounts(entries)).toEqual({ "heian-shodan": 2, "tekki-shodan": 1 });
  });
});

describe("casos de uso de estudo", () => {
  it("monta cartas de todos os baralhos com ids estáveis e únicos", async () => {
    const cards = await new GetStudyCards(repo.glossary, repo.techniques, repo.katas, repo.styles).execute();
    expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
    expect(cards.find((c) => c.id === "kata:heian-shodan")?.url).toBe("/katas/heian-shodan");
    expect(cards.find((c) => c.id === "kyusho:suigetsu")?.url).toBe("/kyusho#suigetsu");
    expect(new Set(cards.map((c) => c.deck)).size).toBe(7);
  });

  it("a roleta tem as katas de todos os estilos, com o Shotokan primeiro e as Heian no começo", async () => {
    const useCase = new GetRoulettePool(repo.katas, repo.styles);
    const all = await useCase.execute();
    expect(all[0]).toMatchObject({ slug: "heian-shodan", styleSlug: "shotokan", styleName: "Shōtōkan" });
    expect(new Set(all.map((k) => k.styleSlug)).size).toBeGreaterThan(1);
    const shotokan = await useCase.execute("shotokan");
    expect(shotokan.every((k) => k.styleSlug === "shotokan")).toBe(true);
    expect(shotokan.length).toBeGreaterThanOrEqual(26);
  });
});
