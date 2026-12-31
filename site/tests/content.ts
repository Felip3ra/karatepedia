import { readFileSync } from "node:fs";
import path from "node:path";
import type { CompetitionKataList, CompetitionRule, RuleComparison } from "@/domain/competition/competition";
import type { GlossaryTerm } from "@/domain/glossary/glossary-term";
import type { HistoryEvent, Master, PhilosophyTopic, Precept } from "@/domain/heritage/heritage";
import type { Bunkai } from "@/domain/katas/bunkai";
import type { Kata } from "@/domain/katas/kata";
import type { Source } from "@/domain/sources/source";
import type { Style } from "@/domain/styles/style";
import type { Technique } from "@/domain/techniques/technique";
import type { GradingRank, KihonDrill, KumiteForm, KumiteRequirement } from "@/domain/training/training";

/** O conteúdo versionado em data/content, lido como o seed lê. */
function load<T>(name: string): T[] {
  return JSON.parse(readFileSync(path.join(__dirname, "..", "data", "content", `${name}.json`), "utf8")) as T[];
}

export const content = {
  sources: load<Source>("sources"),
  styles: load<Style>("styles"),
  techniques: load<Technique>("techniques"),
  katas: load<Kata>("katas"),
  bunkai: load<Bunkai>("bunkai"),
  glossary: load<GlossaryTerm>("glossary"),
  masters: load<Master>("masters"),
  history: load<HistoryEvent>("history"),
  precepts: load<Precept>("precepts"),
  philosophyTopics: load<PhilosophyTopic>("philosophy-topics"),
  grading: load<GradingRank>("grading"),
  kihon: load<KihonDrill>("kihon"),
  kumiteForms: load<KumiteForm>("kumite-forms"),
  kumiteRequirements: load<KumiteRequirement>("kumite-requirements"),
  rules: load<CompetitionRule>("competition-rules"),
  kataLists: load<CompetitionKataList>("competition-kata-lists"),
  comparisons: load<RuleComparison>("rule-comparisons"),
};
