import { describe, expect, it } from "vitest";
import type { ExamProgressRepository } from "@/application/ports/repositories";
import { GetExamPrep, MarkExamItem } from "@/application/use-cases/exam-prep";
import type { User } from "@/domain/accounts/account";
import { examProgress, isExamItemKey, kumiteItemKey, levelIncludes, rankSlug } from "@/domain/study/exam-prep";
import { citations, grading, katas, kumiteForms, kumiteRequirements, techniques } from "./fakes";

describe("preparação para exame (domínio)", () => {
  it("lê as faixas de graduação do requisito de kumite", () => {
    expect(levelIncludes("8º e 7º kyū", "7º kyū")).toBe(true);
    expect(levelIncludes("8º e 7º kyū", "6º kyū")).toBe(false);
    expect(levelIncludes("2º ao 7º dan", "5º dan")).toBe(true);
    expect(levelIncludes("2º ao 7º dan", "1º dan")).toBe(false);
    expect(levelIncludes("2º e 1º kyū", "1º dan")).toBe(false);
    expect(levelIncludes("6º kyū", "6º kyū")).toBe(true);
  });

  it("gera chaves estáveis e confere as recebidas", () => {
    expect(rankSlug("7º kyū")).toBe("7-kyu");
    expect(kumiteItemKey("gohon-kumite", "Oi-zuki jōdan")).toBe("kumite:gohon-kumite:oi-zuki-jodan");
    expect(isExamItemKey("kata:heian-shodan")).toBe(true);
    expect(isExamItemKey("kata:<script>")).toBe(false);
    expect(isExamItemKey("outra:coisa")).toBe(false);
  });

  it("calcula o progresso", () => {
    expect(examProgress([{ key: "a" }, { key: "b" }, { key: "c" }], new Set(["a", "x"]))).toEqual({ done: 1, total: 3, percent: 33 });
    expect(examProgress([], new Set())).toEqual({ done: 0, total: 0, percent: 0 });
  });
});

function memoryProgress(): ExamProgressRepository {
  const rows = new Map<string, Set<string>>();
  return {
    listDone: async (userId) => [...(rows.get(userId) ?? [])],
    set: async (userId, key, done) => {
      const set = rows.get(userId) ?? new Set<string>();
      if (done) set.add(key);
      else set.delete(key);
      rows.set(userId, set);
    },
  };
}

describe("preparação para exame (casos de uso)", () => {
  const user: User = { id: "u1", email: "a@b.co", displayName: "Aluno", roles: [] };

  it("monta a lista do 7º kyū com a kata, o kumite e as técnicas da kata", async () => {
    const progress = memoryProgress();
    const get = new GetExamPrep(grading, katas, techniques, kumiteRequirements, kumiteForms, progress, citations);
    const view = await get.execute({ rank: "7-kyu", userId: null });
    expect(view.ranks.map((r) => r.slug)).toEqual(["8-kyu", "7-kyu", "6-kyu", "5-kyu", "4-kyu", "3-kyu", "2-kyu", "1-kyu", "1-dan"]);
    const groups = Object.fromEntries(view.selected!.groups.map((g) => [g.kind, g.items]));
    expect(groups.kata.map((i) => i.href)).toEqual(["/katas/heian-shodan"]);
    expect(groups.kumite.map((i) => i.label)).toEqual(["Oi-zuki jōdan", "Oi-zuki chūdan"]);
    expect(groups.technique.map((i) => i.label)).toEqual(expect.arrayContaining(["Gedan-barai", "Oi-zuki", "Age-uke"]));
    expect(view.citations.length).toBeGreaterThan(0);
  });

  it("guarda o progresso de quem entrou, e ele vale para outras faixas", async () => {
    const progress = memoryProgress();
    const get = new GetExamPrep(grading, katas, techniques, kumiteRequirements, kumiteForms, progress, citations);
    const mark = new MarkExamItem(progress);
    expect((await mark.execute(null, { itemKey: "tec:gedan-barai", done: true })).ok).toBe(false);
    expect((await mark.execute(user, { itemKey: "invalido", done: true })).ok).toBe(false);
    expect((await mark.execute(user, { itemKey: "tec:gedan-barai", done: true })).ok).toBe(true);
    const seventh = await get.execute({ rank: "7-kyu", userId: "u1" });
    const sixth = await get.execute({ rank: "6-kyu", userId: "u1" });
    expect(seventh.done).toContain("tec:gedan-barai");
    expect(seventh.selected!.progress.done).toBe(1);
    expect(sixth.selected!.groups.find((g) => g.kind === "technique")!.progress.done).toBe(1);
    await mark.execute(user, { itemKey: "tec:gedan-barai", done: false });
    expect((await get.execute({ rank: "7-kyu", userId: "u1" })).done).toEqual([]);
  });

  it("sem faixa escolhida (ou inválida), só lista as faixas", async () => {
    const get = new GetExamPrep(grading, katas, techniques, kumiteRequirements, kumiteForms, memoryProgress(), citations);
    expect((await get.execute({ rank: "99-dan", userId: null })).selected).toBeNull();
  });
});
