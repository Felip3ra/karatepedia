import type { JapaneseTerm } from "../shared/values";

/**
 * Armas naturais: liga a superfície de contato escrita na técnica (texto livre, ex.: "Koshi ou haisoku (peito do pé)"),
 * ou o próprio nome da técnica ("Nukite"), a uma arma natural, pelo nome em romaji (cada nome de "Enpi / Hiji")
 * ou pela tradução, sem diferenciar acentos e aceitando plural.
 */
export function usesWeapon(text: string | null | undefined, weapon: Pick<JapaneseTerm, "romaji" | "translation">): boolean {
  if (!text?.trim()) return false;
  const surface = fold(text);
  return names(weapon).some((name) => new RegExp(`(?<![\\p{L}-])${escape(name)}s?(?![\\p{L}-])`, "u").test(surface));
}

function names(weapon: Pick<JapaneseTerm, "romaji" | "translation">): string[] {
  return [...weapon.romaji.split("/"), weapon.translation]
    .map((n) => n.trim())
    .filter(Boolean)
    .map(fold);
}

/** Minúsculas e sem acentos: "Shutō" e "shuto", "Antebraço" e "antebraco" se encontram. */
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Regiões do corpo, na ordem em que o material da JKA percorre os pontos vitais. */
export const BODY_REGIONS = ["headAndNeck", "trunk", "arms", "legs", "back", "other"] as const;
export type BodyRegion = (typeof BODY_REGIONS)[number];

const VITAL_POINT_REGIONS: Readonly<Record<string, BodyRegion>> = {
  tento: "headAndNeck",
  uto: "headAndNeck",
  kasumi: "headAndNeck",
  seidon: "headAndNeck",
  gansei: "headAndNeck",
  jinchu: "headAndNeck",
  mikazuki: "headAndNeck",
  matsukaze: "headAndNeck",
  murasame: "headAndNeck",
  hichu: "headAndNeck",
  suigetsu: "trunk",
  wakikage: "trunk",
  ganka: "trunk",
  denko: "trunk",
  inazuma: "trunk",
  myojo: "trunk",
  kinteki: "trunk",
  "nai-shakutaku": "arms",
  "gai-shakutaku": "arms",
  shuko: "arms",
  yako: "legs",
  fukuto: "legs",
  kokotsu: "legs",
  kori: "legs",
  keichu: "back",
  kassatsu: "back",
  "ko-denko": "back",
  bitei: "back",
};

/** A região de um ponto vital. Um ponto novo, cadastrado pelo editor, cai em "outros" até ganhar região. */
export function vitalPointRegion(slug: string): BodyRegion {
  return VITAL_POINT_REGIONS[slug] ?? "other";
}

export const KNOWN_VITAL_POINTS = Object.keys(VITAL_POINT_REGIONS);
