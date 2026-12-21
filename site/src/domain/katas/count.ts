/**
 * Contagem japonesa usada no dojo para comandar os movimentos (ichi, ni, san…).
 * Segue a leitura tradicional do dojo: shi (4), shichi (7) e ku (9).
 */
export interface JapaneseCount {
  readonly kanji: string;
  readonly romaji: string;
  /** Em hiragana, para a voz do navegador ler como no dojo (e não "yon" ou "nana"). */
  readonly kana: string;
}

const UNITS: readonly JapaneseCount[] = [
  { kanji: "", romaji: "", kana: "" },
  { kanji: "一", romaji: "ichi", kana: "いち" },
  { kanji: "二", romaji: "ni", kana: "に" },
  { kanji: "三", romaji: "san", kana: "さん" },
  { kanji: "四", romaji: "shi", kana: "し" },
  { kanji: "五", romaji: "go", kana: "ご" },
  { kanji: "六", romaji: "roku", kana: "ろく" },
  { kanji: "七", romaji: "shichi", kana: "しち" },
  { kanji: "八", romaji: "hachi", kana: "はち" },
  { kanji: "九", romaji: "ku", kana: "く" },
];

const TEN: JapaneseCount = { kanji: "十", romaji: "jū", kana: "じゅう" };

/** De 1 a 99; fora disso, null. */
export function japaneseCount(n: number): JapaneseCount | null {
  if (!Number.isInteger(n) || n < 1 || n > 99) return null;
  const tens = Math.floor(n / 10);
  const unit = UNITS[n % 10];
  if (tens === 0) return unit;
  const head = tens === 1 ? TEN : join(UNITS[tens], TEN);
  return unit.kanji ? join(head, unit) : head;
}

function join(a: JapaneseCount, b: JapaneseCount): JapaneseCount {
  return { kanji: a.kanji + b.kanji, romaji: `${a.romaji}-${b.romaji}`, kana: a.kana + b.kana };
}
