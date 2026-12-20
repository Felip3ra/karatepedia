import "server-only";
import { CitationResolver } from "@/application/citations";
import { GetGlossary } from "@/application/use-cases/glossary";
import { GetKataDetails, ListKatas } from "@/application/use-cases/katas";
import { GetSearchIndex } from "@/application/use-cases/search";
import { GetTechniqueDetails, ListTechniques } from "@/application/use-cases/techniques";
import { getDatabase } from "@/infrastructure/db/client";
import {
  DrizzleGlossaryRepository,
  DrizzleKataRepository,
  DrizzleSourceRepository,
  DrizzleStyleRepository,
  DrizzleTechniqueRepository,
} from "@/infrastructure/repositories/content-repositories";

/**
 * Raiz de composição: o único lugar que conhece as implementações concretas.
 * A apresentação pede casos de uso daqui; nada acima da infraestrutura importa o Drizzle.
 */
const katas = new DrizzleKataRepository(getDatabase);
const techniques = new DrizzleTechniqueRepository(getDatabase);
const glossary = new DrizzleGlossaryRepository(getDatabase);
const styles = new DrizzleStyleRepository(getDatabase);
const sources = new DrizzleSourceRepository(getDatabase);
const citations = new CitationResolver(sources);

export const useCases = {
  listKatas: new ListKatas(katas, styles),
  getKataDetails: new GetKataDetails(katas, techniques, styles, citations),
  listTechniques: new ListTechniques(techniques),
  getTechniqueDetails: new GetTechniqueDetails(techniques, katas, citations),
  getGlossary: new GetGlossary(glossary, citations),
  getSearchIndex: new GetSearchIndex(katas, techniques, glossary),
} as const;
