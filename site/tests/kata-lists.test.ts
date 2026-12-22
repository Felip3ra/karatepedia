import { describe, expect, it } from "vitest";
import { KATA_LIST_LEVELS, levelsOf } from "@/domain/competition/competition";
import { content } from "./content";

const list = (style: string) => content.kataLists.find((l) => l.styleSlug === style)!;

describe("lista de katas da WUKF", () => {
  it("todo link leva a uma kata do mesmo estilo", () => {
    const styleById = new Map(content.styles.map((s) => [s.id, s.slug]));
    const styleOfKata = new Map(content.katas.map((k) => [k.slug, styleById.get(k.styleId)]));
    const wrong = content.kataLists.flatMap((l) =>
      KATA_LIST_LEVELS.flatMap((level) => l[level].filter((k) => k.kataSlug && styleOfKata.get(k.kataSlug) !== l.styleSlug).map((k) => k.name)),
    );
    expect(wrong).toEqual([]);
  });

  it("as 26 katas do Shotokan estão na lista, cada uma em um nível", () => {
    const shotokan = list("shotokan");
    expect(KATA_LIST_LEVELS.map((l) => shotokan[l].length)).toEqual([5, 6, 15]);
    expect(levelsOf(shotokan, "heian-shodan")).toEqual(["shitei"]);
    expect(levelsOf(shotokan, "hangetsu")).toEqual(["sentei"]);
    expect(levelsOf(shotokan, "jiin")).toEqual(["tokui"]);
  });

  it("kata repetida conta no nível mais baixo; versões diferentes contam cada uma", () => {
    expect(levelsOf(list("uechi-ryu"), "seisan-uechi")).toEqual(["sentei"]);
    expect(levelsOf(list("kyokushin"), "gekisai-kyokushin")).toEqual(["sentei", "tokui"]);
    expect(levelsOf(list("shotokan"), "nao-existe")).toEqual([]);
  });
});
