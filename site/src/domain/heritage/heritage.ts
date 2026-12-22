import type { CitedContent, JapaneseTerm } from "../shared/values";

/** Gerações de mestres, da Okinawa antiga aos fundadores dos estilos. */
export const MASTER_ERAS = ["okinawa", "foundation", "jkaFounders", "international", "styleFounders"] as const;
export type MasterEra = (typeof MASTER_ERAS)[number];

/** Um capítulo da biografia. */
export interface BiographySection {
  readonly title: string;
  readonly text: string;
}

export interface Master extends CitedContent {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly era: MasterEra;
  readonly order: number;
  readonly birthYear: number | null;
  readonly deathYear: number | null;
  readonly birthplace: string | null;
  readonly role: string;
  readonly summary: string;
  /** Observação sobre datas divergentes entre as fontes. */
  readonly dateNote: string | null;
  readonly highlights: readonly string[];
  readonly biography: readonly BiographySection[];
  /** Slugs dos mestres com quem treinou. */
  readonly teachers: readonly string[];
}

/** "1868–1957"; "?" no lugar da data que as fontes não dão. */
export function lifespan(master: Pick<Master, "birthYear" | "deathYear">): string {
  if (master.birthYear === null && master.deathYear === null) return "datas incertas";
  return `${master.birthYear ?? "?"}–${master.deathYear ?? "?"}`;
}

export function masterUrl(master: Pick<Master, "slug">): string {
  return `/mestres/${master.slug}`;
}

export const HISTORY_ERAS = ["okinawa", "japan", "modern", "brazil"] as const;
export type HistoryEra = (typeof HISTORY_ERAS)[number];

export interface HistoryEvent extends CitedContent {
  readonly year: number;
  /** Data como as fontes a dão ("10 mar. 1853", "c. 1900"). */
  readonly dateLabel: string | null;
  readonly era: HistoryEra;
  readonly title: string;
  readonly description: string;
  readonly masterSlug: string | null;
  readonly styleSlug: string | null;
  /** Divergência entre fontes, ainda a conferir. */
  readonly note: string | null;
}

/**
 * Dōjō kun (os cinco preceitos do dojo), Shōtō nijū kun (os vinte preceitos de Funakoshi)
 * e os dez preceitos de Itosu (a carta de 1908).
 */
export const PRECEPT_SETS = ["dojoKun", "nijuKun", "itosu"] as const;
export type PreceptSet = (typeof PRECEPT_SETS)[number];

export interface Precept extends CitedContent {
  readonly set: PreceptSet;
  readonly number: number;
  readonly japanese: string;
  readonly romaji: string;
  readonly translation: string;
  readonly explanation: string;
}

/** Temas da página de filosofia: o nome da arte, o budō, os conceitos do treino e a etiqueta do dojo. */
export const PHILOSOPHY_TOPIC_KINDS = ["name", "budo", "concept", "etiquette"] as const;
export type PhilosophyTopicKind = (typeof PHILOSOPHY_TOPIC_KINDS)[number];

export interface PhilosophyTopic extends CitedContent {
  readonly slug: string;
  readonly kind: PhilosophyTopicKind;
  readonly order: number;
  readonly term: JapaneseTerm;
  /** Uma frase que resume o tema, mostrada antes do texto. */
  readonly summary: string;
  readonly paragraphs: readonly string[];
}
