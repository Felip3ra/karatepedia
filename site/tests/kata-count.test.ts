import { describe, expect, it } from "vitest";
import { japaneseCount } from "@/domain/katas/count";

describe("contagem japonesa", () => {
  it("usa as leituras do dojo", () => {
    expect([1, 4, 7, 9, 10].map((n) => japaneseCount(n)?.romaji)).toEqual(["ichi", "shi", "shichi", "ku", "jū"]);
  });

  it("monta as dezenas", () => {
    expect(japaneseCount(11)).toEqual({ kanji: "十一", romaji: "jū-ichi", kana: "じゅういち" });
    expect(japaneseCount(20)).toEqual({ kanji: "二十", romaji: "ni-jū", kana: "にじゅう" });
    expect(japaneseCount(65)).toEqual({ kanji: "六十五", romaji: "roku-jū-go", kana: "ろくじゅうご" });
  });

  it("fora de 1 a 99 não conta", () => {
    expect(japaneseCount(0)).toBeNull();
    expect(japaneseCount(100)).toBeNull();
    expect(japaneseCount(2.5)).toBeNull();
  });
});
