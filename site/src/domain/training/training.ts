import type { CitedContent, JapaneseTerm } from "../shared/values";

/** Uma graduação no programa de exames de uma organização. */
export interface GradingRank extends CitedContent {
  readonly organization: string;
  readonly order: number;
  readonly rank: string;
  readonly isDan: boolean;
  /** Katas pedidas: o slug de uma kata do site ou, quando ela não existe aqui, o nome. */
  readonly katas: readonly string[];
  readonly kumite: string | null;
  readonly notes: string | null;
}

export type KihonMovement = "stationary" | "advancing" | "retreating";

export interface KihonStep {
  readonly order: number;
  readonly techniqueId: string;
  readonly stanceId: string;
  readonly movement: KihonMovement;
  readonly repetitions: number;
  readonly notes: string | null;
}

/** Uma sequência de kihon (exercícios básicos), do nível iniciante ao avançado. */
export interface KihonDrill extends CitedContent {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly level: string;
  readonly order: number;
  readonly steps: readonly KihonStep[];
}

/** Forma de kumite combinado ou livre, na ordem em que se aprende. */
export interface KumiteForm extends CitedContent {
  readonly slug: string;
  readonly name: JapaneseTerm;
  readonly order: number;
  readonly summary: string;
  readonly points: readonly string[];
  /** Aviso "conferir": algo que as fontes oficiais não confirmam. */
  readonly note: string | null;
}

/** O kumite que o exame pede numa faixa de graduações. */
export interface KumiteRequirement extends CitedContent {
  readonly order: number;
  readonly level: string;
  /** Slug da forma de kumite, ou "nenhum". */
  readonly formSlug: string;
  readonly attacks: readonly string[];
  readonly note: string | null;
}

export const NO_KUMITE = "nenhum";
