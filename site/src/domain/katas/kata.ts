import type { CitedContent, JapaneseTerm, Video } from "../shared/values";

/** Grupos na ordem de aprendizado do Shotokan; os grupos de outros estilos vêm depois. */
export const KATA_GROUPS = ["heian", "tekki", "intermediate", "advanced", "fundamental", "classical"] as const;
export type KataGroup = (typeof KATA_GROUPS)[number];

export const DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;
export type Direction = (typeof DIRECTIONS)[number];

export type BodySide = "none" | "left" | "right" | "both";
export type TargetLevel = "none" | "jodan" | "chudan" | "gedan";

/** Um movimento da kata, com a posição no embusen (x, y) e para onde o karateca olha. */
export interface KataMovement {
  readonly number: number;
  readonly techniqueId: string;
  readonly stanceId: string;
  readonly side: BodySide;
  readonly level: TargetLevel;
  readonly facing: Direction;
  readonly x: number;
  readonly y: number;
  readonly isKiai: boolean;
  readonly notes: string | null;
}

export interface Kata extends CitedContent {
  readonly slug: string;
  readonly styleId: string;
  readonly name: JapaneseTerm;
  readonly group: KataGroup;
  readonly learningOrder: number;
  readonly movementCount: number;
  readonly embusenShape: string | null;
  readonly description: string;
  /** Nome antigo ou de outros estilos ("Passai", "Chintō"); nulo quando não há. */
  readonly formerName: string | null;
  /** O que o nome quer dizer e por quê. */
  readonly meaning: string | null;
  /** De onde a kata veio, um parágrafo por item. */
  readonly origin: readonly string[];
  /** O que é lenda, hipótese ou divergência entre as fontes. */
  readonly debate: string | null;
  readonly video: Video | null;
  readonly movements: readonly KataMovement[];
}

/** Ângulo da direção em graus, no sentido horário a partir do norte (frente do dojo). */
export function directionAngle(direction: Direction): number {
  return DIRECTIONS.indexOf(direction) * 45;
}

/** Ordem de estudo: grupo e depois a posição no grupo. */
export function compareByLearningOrder(
  a: Pick<Kata, "group" | "learningOrder">,
  b: Pick<Kata, "group" | "learningOrder">,
): number {
  return KATA_GROUPS.indexOf(a.group) - KATA_GROUPS.indexOf(b.group) || a.learningOrder - b.learningOrder;
}

export function kiaiMovements(kata: Pick<Kata, "movements">): number[] {
  return kata.movements.filter((m) => m.isKiai).map((m) => m.number);
}

export function kataUrl(kata: Pick<Kata, "slug">): string {
  return `/katas/${kata.slug}`;
}
