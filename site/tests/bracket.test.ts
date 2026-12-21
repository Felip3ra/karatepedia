import { describe, expect, it } from "vitest";
import {
  cleanNames,
  clearResult,
  createBracket,
  recordResult,
  resolveBracket,
  roundName,
  seedOrder,
  THIRD_PLACE_ID,
  type Bracket,
} from "@/domain/competition/bracket";

const inOrder = (names: string[], thirdPlace: "two-bronzes" | "match" = "two-bronzes") =>
  createBracket(names, { draw: false, thirdPlace, random: () => 0 })!;

/** Vence sempre o lado Aka de cada luta pronta, até a chave acabar. */
function playAll(bracket: Bracket): Bracket {
  let b = bracket;
  for (let guard = 0; guard < 200; guard++) {
    const r = resolveBracket(b);
    const next = [...r.rounds.flat(), ...(r.thirdPlaceMatch ? [r.thirdPlaceMatch] : [])].find((m) => m.ready);
    if (!next) return b;
    b = recordResult(b, next.id, "aka")!;
  }
  return b;
}

describe("chaveamento", () => {
  it("segue a ordem clássica de cabeças de chave", () => {
    expect(seedOrder(4)).toEqual([1, 4, 2, 3]);
    expect(seedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6]);
  });

  it("limpa a lista e diferencia nomes repetidos", () => {
    expect(cleanNames([" Ana ", "", "Bruno", "ana", "  "])).toEqual(["Ana", "Bruno", "ana (2)"]);
  });

  it("recusa menos de 2 participantes", () => {
    expect(createBracket(["Ana"], { draw: false, thirdPlace: "match", random: () => 0 })).toBeNull();
  });

  it("com 5 atletas, monta chave de 8 com 3 byes que passam direto", () => {
    const b = inOrder(["A", "B", "C", "D", "E"]);
    const r = resolveBracket(b);
    expect(r.rounds.map((round) => round.length)).toEqual([4, 2, 1]);
    expect(r.rounds[0].filter((m) => m.bye)).toHaveLength(3);
    expect(r.rounds[0].filter((m) => m.ready).map((m) => [m.aka, m.ao])).toEqual([[3, 4]]);
    expect(r.rounds[1][0].aka).toBe(0); // o cabeça 1 passou pelo bye
  });

  it("o vencedor avança, e mudar um resultado anterior invalida os seguintes", () => {
    let b = inOrder(["A", "B", "C", "D"]);
    b = recordResult(b, "r0-0", "aka")!; // A vence D
    b = recordResult(b, "r0-1", "ao")!; // C vence B
    b = recordResult(b, "r1-0", "ao")!; // C vence a final
    expect(resolveBracket(b).podium).toEqual({ gold: 2, silver: 0, bronze: [3, 1] });
    b = recordResult(b, "r0-0", "ao")!; // na verdade, D venceu A
    expect(b.results["r1-0"]).toBeUndefined();
    expect(resolveBracket(b).rounds[1][0]).toMatchObject({ aka: 3, ao: 2, ready: true });
    expect(clearResult(b, "r0-1").results["r0-1"]).toBeUndefined();
  });

  it("com disputa de 3º lugar, só um bronze, e a chave só termina depois dela", () => {
    let b = inOrder(["A", "B", "C", "D"], "match");
    b = recordResult(b, "r0-0", "aka")!;
    b = recordResult(b, "r0-1", "aka")!;
    b = recordResult(b, "r1-0", "aka")!;
    let r = resolveBracket(b);
    expect(r.finished).toBe(false);
    expect(r.thirdPlaceMatch).toMatchObject({ aka: 3, ao: 2, ready: true });
    b = recordResult(b, THIRD_PLACE_ID, "ao")!;
    r = resolveBracket(b);
    expect(r).toMatchObject({ finished: true, podium: { gold: 0, silver: 1, bronze: [2] } });
  });

  it("chega ao fim com qualquer número de atletas", () => {
    for (const n of [2, 3, 6, 9, 17]) {
      const names = Array.from({ length: n }, (_, i) => `Atleta ${i + 1}`);
      const r = resolveBracket(playAll(inOrder(names, "match")));
      expect(r.finished).toBe(true);
      expect(r.podium.gold).not.toBeNull();
    }
  });

  it("sorteia sem perder ninguém", () => {
    let seed = 7;
    const random = (max: number) => (seed = (seed * 31 + 11) % 997) % max;
    const b = createBracket(["A", "B", "C", "D", "E", "F"], { draw: true, thirdPlace: "two-bronzes", random })!;
    expect([...b.drawOrder].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("dá nome às rodadas a partir do fim", () => {
    expect([0, 1, 2, 3].map((r) => roundName(r, 4))).toEqual(["Oitavas de final", "Quartas de final", "Semifinal", "Final"]);
  });
});
