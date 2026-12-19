import type { ReviewStatus } from "./review-status";

/** Um termo japonês com escrita original, leitura em romaji e tradução. */
export interface JapaneseTerm {
  readonly kanji: string;
  readonly romaji: string;
  readonly translation: string;
}

/** Referência a uma fonte cadastrada, com o trecho (página, artigo) quando houver. */
export interface Citation {
  readonly sourceId: string;
  readonly locator: string | null;
}

/** Imagem de licença livre (Wikimedia Commons), sempre com crédito. */
export interface Picture {
  readonly url: string;
  readonly caption: string | null;
  readonly author: string | null;
  readonly license: string | null;
  readonly licenseUrl: string | null;
  readonly sourcePage: string | null;
}

/** Vídeo incorporado de um canal oficial no YouTube, com crédito do canal. */
export interface Video {
  readonly youTubeId: string;
  readonly channel: string;
  readonly caption: string | null;
  readonly isVertical: boolean;
}

/** Base de todo conteúdo publicado: tem fontes, estado de revisão e, opcionalmente, uma imagem. */
export interface CitedContent {
  readonly id: string;
  readonly citations: readonly Citation[];
  readonly reviewStatus: ReviewStatus;
  readonly picture: Picture | null;
}

export function youTubeWatchUrl(video: Video): string {
  return `https://www.youtube.com/watch?v=${video.youTubeId}`;
}

export function youTubeEmbedUrl(video: Video): string {
  return `https://www.youtube-nocookie.com/embed/${video.youTubeId}`;
}

/** Remove acentos, macrons e pontuação: "Kōkutsu-dachi" vira "kokutsu dachi". */
export function normalizeText(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
