import { describe, expect, it } from "vitest";
import { glossaryTermUrl } from "@/domain/glossary/glossary-term";
import { compareByLearningOrder, directionAngle, kiaiMovements } from "@/domain/katas/kata";
import { weakestStatus } from "@/domain/shared/review-status";
import { normalizeText } from "@/domain/shared/values";
import { isAvailable } from "@/lib/navigation";

describe("domínio", () => {
  it("uma página só é revisada se todo o conteúdo dela for", () => {
    expect(weakestStatus(["reviewed", "pendingReview", "reviewed"])).toBe("pendingReview");
    expect(weakestStatus(["reviewed"])).toBe("reviewed");
    expect(weakestStatus([])).toBe("draft");
  });

  it("normaliza acentos, macrons e hífens para a busca", () => {
    expect(normalizeText("Kōkutsu-dachi")).toBe("kokutsu dachi");
    expect(normalizeText("  Ação!  ")).toBe("acao");
  });

  it("ordena as katas pelo grupo e depois pela posição no grupo", () => {
    const katas = [
      { group: "tekki" as const, learningOrder: 1 },
      { group: "heian" as const, learningOrder: 2 },
      { group: "heian" as const, learningOrder: 1 },
    ];
    expect([...katas].sort(compareByLearningOrder)).toEqual([katas[2], katas[1], katas[0]]);
  });

  it("converte a direção em ângulo a partir da frente do dojo", () => {
    expect(directionAngle("N")).toBe(0);
    expect(directionAngle("E")).toBe(90);
    expect(directionAngle("NW")).toBe(315);
  });

  it("lista os movimentos com kiai", () => {
    const movement = { isKiai: false };
    expect(kiaiMovements({ movements: [{ ...movement, number: 1 }, { isKiai: true, number: 9 }] as never })).toEqual([9]);
  });

  it("armas naturais e kyūsho têm página própria; o resto fica no glossário", () => {
    expect(glossaryTermUrl({ slug: "seiken", category: "handWeapons" })).toBe("/armas-naturais#seiken");
    expect(glossaryTermUrl({ slug: "suigetsu", category: "vitalPoints" })).toBe("/kyusho#suigetsu");
    expect(glossaryTermUrl({ slug: "rei", category: "dojo" })).toBe("/glossario#rei");
  });
});

describe("links internos durante a migração", () => {

  it("páginas migradas aparecem; as futuras ficam escondidas", () => {
    expect(isAvailable("/katas/heian-shodan")).toBe(true);
    expect(isAvailable("/glossario#rei")).toBe(true);
    expect(isAvailable("/")).toBe(true);
    expect(isAvailable("/historia#okinawa")).toBe(true);
    expect(isAvailable("/quiz")).toBe(true);
    expect(isAvailable("/pergunte?q=kata")).toBe(true);
    expect(isAvailable("/configuracoes")).toBe(false);
  });
});
