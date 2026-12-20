import "server-only";
import { CitationResolver } from "@/application/citations";
import { AskSite, GetChatDocuments } from "@/application/use-cases/chat";
import { GetGlossary } from "@/application/use-cases/glossary";
import {
  GetHistory,
  GetMasterDetails,
  GetPhilosophy,
  GetStyleDetails,
  ListMasters,
  ListStyles,
} from "@/application/use-cases/heritage";
import { GetKataDetails, ListKatas } from "@/application/use-cases/katas";
import { GetBodyWeapons, GetCompetitionRules, GetVitalPoints, ListSources } from "@/application/use-cases/reference";
import { GetSearchIndex } from "@/application/use-cases/search";
import { GetRoulettePool, GetStudyCards } from "@/application/use-cases/study";
import { GetTechniqueDetails, ListTechniques } from "@/application/use-cases/techniques";
import { GetGrading, GetKihon, GetKumite } from "@/application/use-cases/training";
import type { CompetitionRule, RuleComparison } from "@/domain/competition/competition";
import type { HistoryEvent, Master, Precept } from "@/domain/heritage/heritage";
import type { GradingRank, KihonDrill, KumiteForm, KumiteRequirement } from "@/domain/training/training";
import { chatOptionsFromEnv, OpenAiCompatibleChatModel } from "@/infrastructure/chat/openai-compatible-chat-model";
import { getDatabase } from "@/infrastructure/db/client";
import * as tables from "@/infrastructure/db/schema";
import {
  DrizzleGlossaryRepository,
  DrizzleKataRepository,
  DrizzleListRepository,
  DrizzleSlugRepository,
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
const masters = new DrizzleSlugRepository<Master>(getDatabase, tables.masters);
const history = new DrizzleListRepository<HistoryEvent>(getDatabase, tables.historyEvents);
const precepts = new DrizzleListRepository<Precept>(getDatabase, tables.precepts);
const grading = new DrizzleListRepository<GradingRank>(getDatabase, tables.gradingRanks);
const kihon = new DrizzleListRepository<KihonDrill>(getDatabase, tables.kihonDrills);
const kumiteForms = new DrizzleListRepository<KumiteForm>(getDatabase, tables.kumiteForms);
const kumiteRequirements = new DrizzleListRepository<KumiteRequirement>(getDatabase, tables.kumiteRequirements);
const rules = new DrizzleListRepository<CompetitionRule>(getDatabase, tables.competitionRules);
const comparisons = new DrizzleListRepository<RuleComparison>(getDatabase, tables.ruleComparisons);
const citations = new CitationResolver(sources);
const chatModel = new OpenAiCompatibleChatModel(chatOptionsFromEnv(process.env));

export const useCases = {
  listKatas: new ListKatas(katas, styles),
  getKataDetails: new GetKataDetails(katas, techniques, styles, citations),
  listTechniques: new ListTechniques(techniques),
  getTechniqueDetails: new GetTechniqueDetails(techniques, katas, citations),
  getGlossary: new GetGlossary(glossary, citations),
  getSearchIndex: new GetSearchIndex(katas, techniques, glossary, styles, masters),
  listStyles: new ListStyles(styles, katas),
  getStyleDetails: new GetStyleDetails(styles, katas, masters, history, citations),
  listMasters: new ListMasters(masters),
  getMasterDetails: new GetMasterDetails(masters, styles, history, citations),
  getHistory: new GetHistory(history, masters, styles, citations),
  getPhilosophy: new GetPhilosophy(precepts, citations),
  getGrading: new GetGrading(grading, katas, citations),
  getKihon: new GetKihon(kihon, techniques, citations),
  getKumite: new GetKumite(kumiteForms, kumiteRequirements, citations),
  getCompetitionRules: new GetCompetitionRules(rules, comparisons, citations),
  getBodyWeapons: new GetBodyWeapons(glossary, techniques, citations),
  getVitalPoints: new GetVitalPoints(glossary, citations),
  listSources: new ListSources(sources),
  getStudyCards: new GetStudyCards(glossary, techniques, katas, styles),
  getRoulettePool: new GetRoulettePool(katas, styles),
  getChatDocuments: new GetChatDocuments({
    katas,
    techniques,
    styles,
    masters,
    glossary,
    kihon,
    kumiteForms,
    kumiteRequirements,
    history,
    rules,
    precepts,
  }),
  askSite: new AskSite(chatModel),
} as const;
