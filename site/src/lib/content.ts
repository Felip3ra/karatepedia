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
