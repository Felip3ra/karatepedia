import { cacheLife, cacheTag } from "next/cache";
import { useCases } from "@/composition/container";

/**
 * Leituras da apresentação, cacheadas. O conteúdo muda pouco: as páginas são pré-renderizadas
 * e invalidadas pela tag "content" quando o editor salvar algo.
 */
export async function getKataCatalog() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.listKatas.execute();
}

export async function getKata(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getKataDetails.execute(slug);
}

export async function getKataBunkai(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getKataBunkai.execute(slug);
}

export async function getBunkaiPage() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getBunkaiPage.execute();
}

export async function getTechniqueCatalog() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.listTechniques.execute();
}

export async function getTechnique(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getTechniqueDetails.execute(slug);
}

export async function getGlossary() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getGlossary.execute();
}

export async function getSearchIndex() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getSearchIndex.execute();
}

export async function getStyleCatalog() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.listStyles.execute();
}

export async function getStyle(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getStyleDetails.execute(slug);
}

export async function getMasterCatalog() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.listMasters.execute();
}

export async function getMaster(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getMasterDetails.execute(slug);
}

export async function getHistory() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getHistory.execute();
}

export async function getPhilosophy() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getPhilosophy.execute();
}

export async function getGrading() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getGrading.execute();
}

export async function getKihon() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getKihon.execute();
}

export async function getKumite() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getKumite.execute();
}

export async function getCompetitionRules() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getCompetitionRules.execute();
}

export async function getBodyWeapons() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getBodyWeapons.execute();
}

export async function getVitalPoints() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getVitalPoints.execute();
}

export async function getSources() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.listSources.execute();
}

export async function getStudyCards() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getStudyCards.execute();
}

export async function getRoulettePool(style?: string) {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getRoulettePool.execute(style);
}

export async function getChatDocuments() {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  return useCases.getChatDocuments.execute();
}

/** Nome de cada kata pelo slug, para os programas de faixa das organizações. */
export async function getKataNames(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("days");
  cacheTag("content");
  const { groups } = await useCases.listKatas.execute();
  return Object.fromEntries(groups.flatMap((g) => g.katas.map((k) => [k.slug, k.name.romaji])));
}
