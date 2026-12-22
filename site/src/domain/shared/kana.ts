/**
 * Romaji → katakana, para a voz japonesa ler o termo como no dojo. Ler o kanji não serve: muitas leituras do
 * karatê (抜塞, 安里安恒) não estão nos dicionários das vozes. As vogais longas (ō, ū) viram "ー".
 */
const ROWS: readonly (readonly [string, string])[] = [
  ["", "アイウエオ"],
  ["k", "カキクケコ"],
  ["g", "ガギグゲゴ"],
  ["s", "サシスセソ"],
  ["z", "ザジズゼゾ"],
  ["t", "タチツテト"],
  ["d", "ダヂヅデド"],
  ["n", "ナニヌネノ"],
  ["h", "ハヒフヘホ"],
  ["b", "バビブベボ"],
  ["p", "パピプペポ"],
  ["m", "マミムメモ"],
  ["r", "ラリルレロ"],
];

/** "tu", "si" e parecidos não existem no romaji Hepburn: ficam de fora, porque denunciam palavra que não é japonesa. */
const NOT_HEPBURN = ["si", "ti", "tu", "hu", "zi", "di", "du"];

const SYLLABLES: ReadonlyMap<string, string> = new Map([
  ...ROWS.flatMap(([consonant, row]) => [..."aiueo"].map((vowel, i) => [consonant + vowel, row[i]] as const)),
  ...(
    [
      ["ky", "キ"],
      ["gy", "ギ"],
      ["sh", "シ"],
      ["j", "ジ"],
      ["ch", "チ"],
      ["ny", "ニ"],
      ["hy", "ヒ"],
      ["by", "ビ"],
      ["py", "ピ"],
      ["my", "ミ"],
      ["ry", "リ"],
    ] as const
  ).flatMap(([c, k]) => [[`${c}a`, `${k}ャ`] as const, [`${c}u`, `${k}ュ`] as const, [`${c}o`, `${k}ョ`] as const]),
  ["shi", "シ"],
  ["chi", "チ"],
  ["ji", "ジ"],
  ["tsu", "ツ"],
  ["fu", "フ"],
  ["fa", "ファ"], // Saifa, Kururunfa
  ["fi", "フィ"],
  ["fe", "フェ"],
  ["fo", "フォ"],
  ["ya", "ヤ"],
  ["yu", "ユ"],
  ["yo", "ヨ"],
  ["wa", "ワ"],
].filter(([k]) => !NOT_HEPBURN.includes(k)) as [string, string][]);

const LONG: Readonly<Record<string, string>> = { ā: "a", ī: "i", ū: "u", ē: "e", ō: "o" };

/** Katakana do termo, ou null quando o texto não é romaji (ex.: palavras em português). */
export function romajiToKana(romaji: string): string | null {
  const parts = romaji
    .normalize("NFC")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ") // "Funakoshi Yoshitaka (Gigō)": o complemento não é lido
    .split(/[/·,;.…→]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => part.split(/\s+/).map(word));
  if (parts.length === 0 || parts.some((words) => words.some((w) => w === null))) return null;
  return parts.map((words) => words.join(" ")).join("、");
}

function word(text: string): string | null {
  const s = text.replace(/-/g, "");
  let out = "";
  for (let i = 0; i < s.length; ) {
    const rest = s.slice(i);
    if (/^['’]/.test(rest)) {
      i += 1;
      continue;
    }
    // "n" sem vogal depois, e "m" antes de b, p e m (Embusen, Kempō).
    if (/^n(?![aiueoyāīūēō])/.test(rest) || /^m[bpm]/.test(rest)) {
      out += "ン";
      i += 1;
      continue;
    }
    if (/^([kgsztdhbpcfjr])\1/.test(rest) || rest.startsWith("tch")) {
      out += "ッ";
      i += 1;
      continue;
    }
    const match = /^[^aiueoāīūēō]*([aiueoāīūēō])/.exec(rest);
    if (!match) return null;
    const long = LONG[match[1]];
    const kana = SYLLABLES.get(match[0].slice(0, -1) + (long ?? match[1]));
    if (!kana) return null;
    out += long ? `${kana}ー` : kana;
    i += match[0].length;
  }
  return out;
}
