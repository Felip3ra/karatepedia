import "server-only";
import { CitationResolver } from "@/application/citations";
import {
  ListUsers,
  Register,
  RequestPasswordReset,
  ResetPassword,
  Sessions,
  SetUserRole,
  SignIn,
  SignInWithGoogle,
} from "@/application/use-cases/accounts";
import {
  AcceptInvite,
  ChangeOrganization,
  CreateInvite,
  CreateOrganization,
  GetInvite,
  GetOrganization,
  ListOrganizations,
} from "@/application/use-cases/organizations";
import { CreateSource, GetContentForEdit, SaveContent } from "@/application/use-cases/editing";
import {
  GetEditorialOverview,
  GetReviewItem,
  ListEditorialHistory,
  ListPendingChecks,
  ListReviewQueue,
  ReviewContent,
} from "@/application/use-cases/editorial";
import {
  AcceptReviewerInvite,
  CreateReviewerInvite,
  GetReviewerInvite,
  ListErrorReports,
  ReportError,
  ResolveErrorReport,
} from "@/application/use-cases/reviewing";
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
import { GetBunkaiPage, GetKataBunkai } from "@/application/use-cases/bunkai";
import { GetKataDetails, ListKatas } from "@/application/use-cases/katas";
import { GetBodyWeapons, GetCompetitionRules, GetVitalPoints, ListSources } from "@/application/use-cases/reference";
import { GetSearchIndex } from "@/application/use-cases/search";
import { GetRoulettePool, GetStudyCards } from "@/application/use-cases/study";
import { GetExamPrep, MarkExamItem } from "@/application/use-cases/exam-prep";
import { GetTechniqueDetails, ListTechniques } from "@/application/use-cases/techniques";
import { GetGrading, GetKihon, GetKumite } from "@/application/use-cases/training";
import type { CompetitionKataList, CompetitionRule, RuleComparison } from "@/domain/competition/competition";
import type { Bunkai } from "@/domain/katas/bunkai";
import type { HistoryEvent, Master, PhilosophyTopic, Precept } from "@/domain/heritage/heritage";
import type { GradingRank, KihonDrill, KumiteForm, KumiteRequirement } from "@/domain/training/training";
import { nextContentCache } from "@/infrastructure/cache/next-content-cache";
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
import {
  DrizzlePasswordResetStore,
  DrizzleSessionStore,
  DrizzleUserRepository,
} from "@/infrastructure/repositories/account-repositories";
import { GoogleIdentityProvider, googleOptionsFromEnv } from "@/infrastructure/auth/google-identity-provider";
import { mailerFromOptions, mailOptionsFromEnv } from "@/infrastructure/mail/mailers";
import {
  DrizzleContentEditor,
  DrizzleEditorialStore,
  DrizzleSourceWriter,
} from "@/infrastructure/repositories/editorial-repositories";
import { DrizzleErrorReportRepository, DrizzleReviewerInviteStore } from "@/infrastructure/repositories/reviewing-repositories";
import { DrizzleOrganizationRepository } from "@/infrastructure/repositories/organization-repository";
import { DrizzleExamProgressRepository } from "@/infrastructure/repositories/exam-progress-repository";
import { nodeTokens, ScryptPasswordHasher, systemClock } from "@/infrastructure/security/node-security";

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
const philosophyTopics = new DrizzleListRepository<PhilosophyTopic>(getDatabase, tables.philosophyTopics);
const bunkai = new DrizzleListRepository<Bunkai>(getDatabase, tables.bunkai);
const grading = new DrizzleListRepository<GradingRank>(getDatabase, tables.gradingRanks);
const kihon = new DrizzleListRepository<KihonDrill>(getDatabase, tables.kihonDrills);
const kumiteForms = new DrizzleListRepository<KumiteForm>(getDatabase, tables.kumiteForms);
const kumiteRequirements = new DrizzleListRepository<KumiteRequirement>(getDatabase, tables.kumiteRequirements);
const rules = new DrizzleListRepository<CompetitionRule>(getDatabase, tables.competitionRules);
const comparisons = new DrizzleListRepository<RuleComparison>(getDatabase, tables.ruleComparisons);
const kataLists = new DrizzleListRepository<CompetitionKataList>(getDatabase, tables.competitionKataLists);
const citations = new CitationResolver(sources);
const chatModel = new OpenAiCompatibleChatModel(chatOptionsFromEnv(process.env));

const users = new DrizzleUserRepository(getDatabase);
const hasher = new ScryptPasswordHasher();
const sessionStore = new DrizzleSessionStore(getDatabase);
const sessions = new Sessions(sessionStore, users, nodeTokens, systemClock);
const passwordResets = new DrizzlePasswordResetStore(getDatabase);
const mailer = mailerFromOptions(mailOptionsFromEnv(process.env));
const google = new GoogleIdentityProvider(googleOptionsFromEnv(process.env));
const adminEmails = (process.env.ADMIN_EMAILS ?? "").split(",").filter((e) => e.trim());
const editorial = new DrizzleEditorialStore(getDatabase);
const editor = new DrizzleContentEditor(getDatabase);
const errorReports = new DrizzleErrorReportRepository(getDatabase);
const reviewerInvites = new DrizzleReviewerInviteStore(getDatabase);
const organizations = new DrizzleOrganizationRepository(getDatabase);
const examProgress = new DrizzleExamProgressRepository(getDatabase);

export const useCases = {
  listKatas: new ListKatas(katas, styles),
  getKataDetails: new GetKataDetails(katas, techniques, styles, citations, kataLists),
  getKataBunkai: new GetKataBunkai(bunkai, citations),
  getBunkaiPage: new GetBunkaiPage(bunkai, katas, citations),
  listTechniques: new ListTechniques(techniques),
  getTechniqueDetails: new GetTechniqueDetails(techniques, katas, citations),
  getGlossary: new GetGlossary(glossary, citations),
  getSearchIndex: new GetSearchIndex(katas, techniques, glossary, styles, masters),
  listStyles: new ListStyles(styles, katas),
  getStyleDetails: new GetStyleDetails(styles, katas, masters, history, citations),
  listMasters: new ListMasters(masters),
  getMasterDetails: new GetMasterDetails(masters, styles, history, citations),
  getHistory: new GetHistory(history, masters, styles, citations),
  getPhilosophy: new GetPhilosophy(precepts, philosophyTopics, citations),
  getGrading: new GetGrading(grading, katas, citations),
  getKihon: new GetKihon(kihon, techniques, citations),
  getKumite: new GetKumite(kumiteForms, kumiteRequirements, citations),
  getCompetitionRules: new GetCompetitionRules(rules, comparisons, kataLists, styles, citations),
  getBodyWeapons: new GetBodyWeapons(glossary, techniques, citations),
  getVitalPoints: new GetVitalPoints(glossary, citations),
  listSources: new ListSources(sources),
  getStudyCards: new GetStudyCards(glossary, techniques, katas, styles),
  getRoulettePool: new GetRoulettePool(katas, styles),
  getExamPrep: new GetExamPrep(grading, katas, techniques, kumiteRequirements, kumiteForms, examProgress, citations),
  markExamItem: new MarkExamItem(examProgress),
  getChatDocuments: new GetChatDocuments({
    katas,
    techniques,
    bunkai,
    styles,
    masters,
    glossary,
    kihon,
    kumiteForms,
    kumiteRequirements,
    history,
    rules,
    kataLists,
    precepts,
    philosophyTopics,
  }),
  askSite: new AskSite(chatModel),

  sessions,
  register: new Register(users, hasher, nodeTokens, sessions, adminEmails),
  signIn: new SignIn(users, hasher, sessions),
  signInWithGoogle: new SignInWithGoogle(google, users, nodeTokens, sessions, adminEmails),
  requestPasswordReset: new RequestPasswordReset(users, passwordResets, mailer, nodeTokens, systemClock),
  resetPassword: new ResetPassword(users, passwordResets, sessionStore, hasher, nodeTokens, sessions, systemClock),
  listUsers: new ListUsers(users),
  setUserRole: new SetUserRole(users),

  getEditorialOverview: new GetEditorialOverview(editorial),
  listReviewQueue: new ListReviewQueue(editorial),
  getReviewItem: new GetReviewItem(editorial, citations),
  reviewContent: new ReviewContent(editorial, nextContentCache, nodeTokens, systemClock),
  listEditorialHistory: new ListEditorialHistory(editorial),
  listPendingChecks: new ListPendingChecks(katas, rules, kumiteForms, history),
  getContentForEdit: new GetContentForEdit(editor, sources),
  saveContent: new SaveContent(editor, sources, nextContentCache, nodeTokens, systemClock),
  createSource: new CreateSource(new DrizzleSourceWriter(getDatabase), nextContentCache, nodeTokens),

  reportError: new ReportError(editor, errorReports, nodeTokens, systemClock),
  listErrorReports: new ListErrorReports(errorReports),
  resolveErrorReport: new ResolveErrorReport(errorReports, systemClock),
  createReviewerInvite: new CreateReviewerInvite(reviewerInvites, nodeTokens, systemClock),
  getReviewerInvite: new GetReviewerInvite(reviewerInvites, nodeTokens, systemClock),
  acceptReviewerInvite: new AcceptReviewerInvite(reviewerInvites, users, nodeTokens, systemClock),

  listOrganizations: new ListOrganizations(organizations),
  createOrganization: new CreateOrganization(organizations, users, nodeTokens, systemClock),
  getOrganization: new GetOrganization(organizations, systemClock),
  changeOrganization: new ChangeOrganization(organizations, users, nodeTokens, systemClock),
  createInvite: new CreateInvite(organizations, nodeTokens, systemClock),
  getInvite: new GetInvite(organizations, nodeTokens, systemClock),
  acceptInvite: new AcceptInvite(organizations, nodeTokens, systemClock),
} as const;
