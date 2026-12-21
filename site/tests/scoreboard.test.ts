import { describe, expect, it } from "vitest";
import { scoreMatch, type MatchEvent, type ScoreKind, type Side } from "@/domain/competition/scoreboard";

const score = (side: Side, kind: ScoreKind, remaining = 100): MatchEvent => ({ type: "score", side, kind, remaining });
const penalty = (side: Side, remaining = 100): MatchEvent => ({ type: "penalty", side, remaining });

describe("placar WKF", () => {
  it("soma yuko, waza-ari e ippon e dá o senshu a quem marca primeiro", () => {
    const r = scoreMatch("wkf", [score("ao", "yuko"), score("aka", "ippon"), score("aka", "waza-ari")], false);
    expect([r.aka.points, r.ao.points]).toEqual([5, 1]);
    expect(r.ao.senshu).toBe(true);
    expect(r.over).toBe(false);
  });

  it("8 pontos de diferença encerram a luta, e nada depois conta", () => {
    const r = scoreMatch("wkf", [score("aka", "ippon"), score("aka", "ippon"), score("aka", "waza-ari"), score("ao", "ippon")], false);
    expect(r).toMatchObject({ winner: "aka", reason: "gap", over: true });
    expect(r.ao.points).toBe(0);
  });

  it("no fim do tempo, desempata por senshu, depois ippons, depois waza-aris", () => {
    expect(scoreMatch("wkf", [score("ao", "yuko"), score("aka", "yuko")], true)).toMatchObject({ winner: "ao", reason: "senshu" });
    const senshuGone: MatchEvent[] = [
      score("ao", "waza-ari"),
      score("aka", "yuko"),
      score("aka", "yuko"),
      { type: "remove-senshu", side: "ao", remaining: 10 },
    ];
    expect(scoreMatch("wkf", senshuGone, true)).toMatchObject({ winner: "ao", reason: "waza-aris", senshu: "void" });
    expect(scoreMatch("wkf", [], true)).toMatchObject({ winner: null, needsDecision: true });
    expect(scoreMatch("wkf", [{ type: "decision", side: "aka", remaining: 0 }], true)).toMatchObject({ winner: "aka", reason: "hantei" });
  });

  it("senshu retirado antes dos 15 segundos finais volta a ficar em disputa", () => {
    const r = scoreMatch("wkf", [score("aka", "yuko"), { type: "remove-senshu", side: "aka", remaining: 60 }, score("ao", "yuko")], false);
    expect(r.senshu).toBe("ao");
  });

  it("o quinto degrau de penalidade (hansoku) dá a vitória ao adversário", () => {
    const four = [penalty("aka"), penalty("aka"), penalty("aka"), penalty("aka")];
    expect(scoreMatch("wkf", four, false)).toMatchObject({ over: false, aka: { penalties: 4 } });
    expect(scoreMatch("wkf", [...four, penalty("aka")], false)).toMatchObject({ winner: "ao", reason: "hansoku" });
  });

  it("desclassificação e desistência encerram a luta", () => {
    expect(scoreMatch("wkf", [{ type: "disqualify", side: "ao", reason: "kiken", remaining: 50 }], false)).toMatchObject({
      winner: "aka",
      reason: "kiken",
    });
  });
});

describe("placar JKA (shobu ippon)", () => {
  it("um ippon ou dois waza-ari encerram a luta", () => {
    expect(scoreMatch("jka", [score("aka", "ippon")], false)).toMatchObject({ winner: "aka", reason: "ippon" });
    expect(scoreMatch("jka", [score("ao", "waza-ari")], false).over).toBe(false);
    expect(scoreMatch("jka", [score("ao", "waza-ari"), score("ao", "waza-ari")], false)).toMatchObject({ winner: "ao" });
  });

  it("yuko não existe, e sem ippon no tempo os juízes decidem", () => {
    expect(scoreMatch("jka", [score("aka", "yuko")], false).aka.points).toBe(0);
    expect(scoreMatch("jka", [score("aka", "waza-ari")], true)).toMatchObject({ winner: null, needsDecision: true });
  });
});

describe("treino livre", () => {
  it("pontua como a WKF e pode dispensar os 8 pontos e o senshu", () => {
    const events = [score("aka", "ippon"), score("aka", "ippon"), score("aka", "ippon")];
    expect(scoreMatch("livre", events, false)).toMatchObject({ winner: "aka", reason: "gap" });
    const open = scoreMatch("livre", events, false, { gapEnds: false, senshu: false });
    expect(open).toMatchObject({ over: false, senshu: null, aka: { points: 9, senshu: false } });
    expect(scoreMatch("wkf", events, false, { gapEnds: false, senshu: false }).over).toBe(true);
  });
});

describe("placar JKA (shobu sanbon)", () => {
  it("vence quem soma dois ippons; dois waza-ari valem um ippon", () => {
    expect(scoreMatch("sanbon", [score("aka", "ippon")], false).over).toBe(false);
    expect(scoreMatch("sanbon", [score("aka", "ippon"), score("aka", "ippon")], false)).toMatchObject({ winner: "aka", reason: "ippon" });
    const mixed = [score("ao", "waza-ari"), score("ao", "waza-ari"), score("ao", "waza-ari")];
    expect(scoreMatch("sanbon", mixed, false).over).toBe(false);
    expect(scoreMatch("sanbon", [...mixed, score("ao", "waza-ari")], false)).toMatchObject({ winner: "ao" });
  });

  it("sem os dois ippons no tempo, os juízes decidem", () => {
    expect(scoreMatch("sanbon", [score("aka", "ippon")], true)).toMatchObject({ winner: null, needsDecision: true });
  });
});
