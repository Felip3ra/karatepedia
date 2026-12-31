import type { CompetitionKataList, CompetitionRule, RuleComparison } from "@/domain/competition/competition";
import type { GlossaryCategory, GlossaryTerm } from "@/domain/glossary/glossary-term";
import type { HistoryEvent, Master, PhilosophyTopic, Precept } from "@/domain/heritage/heritage";
import type { Bunkai } from "@/domain/katas/bunkai";
import type { Kata } from "@/domain/katas/kata";
import type { Source } from "@/domain/sources/source";
import type { Style } from "@/domain/styles/style";
import type { Technique } from "@/domain/techniques/technique";
import type { GradingRank, KihonDrill, KumiteForm, KumiteRequirement } from "@/domain/training/training";

/**
 * Portas de leitura do conteúdo. A aplicação depende só destas interfaces;
 * a infraestrutura (Drizzle/Postgres) as implementa.
 */
export interface KataRepository {
  list(): Promise<readonly Kata[]>;
  findBySlug(slug: string): Promise<Kata | null>;
}

export interface TechniqueRepository {
  list(): Promise<readonly Technique[]>;
  findBySlug(slug: string): Promise<Technique | null>;
}

export interface GlossaryRepository {
  list(categories?: readonly GlossaryCategory[]): Promise<readonly GlossaryTerm[]>;
}

export interface StyleRepository {
  list(): Promise<readonly Style[]>;
  findBySlug(slug: string): Promise<Style | null>;
}

export interface SourceRepository {
  list(): Promise<readonly Source[]>;
  findByIds(ids: readonly string[]): Promise<readonly Source[]>;
}

/** Conteúdo lido sempre inteiro: são poucas linhas, e a ordem é regra do domínio (fica nos casos de uso). */
export interface ListRepository<T> {
  list(): Promise<readonly T[]>;
}

export interface MasterRepository extends ListRepository<Master> {
  findBySlug(slug: string): Promise<Master | null>;
}

export type HistoryRepository = ListRepository<HistoryEvent>;
export type PreceptRepository = ListRepository<Precept>;
export type BunkaiRepository = ListRepository<Bunkai>;
export type PhilosophyTopicRepository = ListRepository<PhilosophyTopic>;
export type GradingRepository = ListRepository<GradingRank>;
export type KihonRepository = ListRepository<KihonDrill>;
export type KumiteFormRepository = ListRepository<KumiteForm>;
export type KumiteRequirementRepository = ListRepository<KumiteRequirement>;
export type CompetitionRuleRepository = ListRepository<CompetitionRule>;
export type CompetitionKataListRepository = ListRepository<CompetitionKataList>;
export type RuleComparisonRepository = ListRepository<RuleComparison>;

/** O que cada pessoa já marcou como dominado na preparação para exame. */
export interface ExamProgressRepository {
  listDone(userId: string): Promise<readonly string[]>;
  set(userId: string, itemKey: string, done: boolean): Promise<void>;
}
