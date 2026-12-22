import { describe, expect, it } from "vitest";
import { romajiToKana } from "@/domain/shared/kana";
import { content } from "./content";

describe("leitura dos termos para a voz japonesa", () => {
  it.each([
    ["Kōkutsu-dachi", "コークツダチ"],
    ["Bassai Dai", "バッサイ ダイ"],
    ["Embusen", "エンブセン"],
    ["Kan’ei", "カンエイ"],
    ["Ma-ai", "マアイ"],
    ["Shutō-uke", "シュトーウケ"],
    ["Matcha", "マッチャ"],
    ["Hanmi", "ハンミ"],
    ["Ōtsuka Hironori", "オーツカ ヒロノリ"],
    ["Empi / Hiji", "エンピ、ヒジ"],
    ["Funakoshi Yoshitaka (Gigō)", "フナコシ ヨシタカ"],
    ["Karate ni sente nashi", "カラテ ニ センテ ナシ"],
  ])("%s", (romaji, kana) => expect(romajiToKana(romaji)).toBe(kana));

  it("não tenta ler o que não é japonês", () => {
    expect(romajiToKana("Budō na escola")).toBeNull();
    expect(romajiToKana("")).toBeNull();
  });

  it("todo termo com botão tem leitura", () => {
    const names = [
      ...[...content.katas, ...content.techniques, ...content.masters, ...content.styles, ...content.kumiteForms].map((x) => x.name.romaji),
      ...content.glossary.map((g) => g.term.romaji),
      ...content.precepts.map((p) => p.romaji),
    ];
    expect(names.filter((n) => romajiToKana(n) === null)).toEqual([]);
  });
});
