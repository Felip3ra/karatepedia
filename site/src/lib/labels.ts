import type { ExamScore, ExamSection, OrganizationRole } from "@/domain/organizations/organization";
import type { Role } from "@/domain/accounts/account";
import type { BunkaiKind } from "@/domain/katas/bunkai";
import type { ContentType, EditorialAction } from "@/domain/editorial/editorial";
import type { ReportStatus } from "@/domain/editorial/error-report";
import type { PendingCheckKind } from "@/domain/editorial/pending-checks";
import type { KataListLevel, RuleBook, RuleTopic } from "@/domain/competition/competition";
import type { BodyRegion } from "@/domain/glossary/body";
import type { GlossaryCategory } from "@/domain/glossary/glossary-term";
import type { HistoryEra, MasterEra, PhilosophyTopicKind, PreceptSet } from "@/domain/heritage/heritage";
import type { BodySide, KataGroup, TargetLevel } from "@/domain/katas/kata";
import type { ReviewStatus } from "@/domain/shared/review-status";
import type { SourceKind, SourceReliability } from "@/domain/sources/source";
import type { DrawMode } from "@/domain/study/roulette";
import type { StudyDeck } from "@/domain/study/study-card";
import type { TrainingFocus } from "@/domain/study/training-diary";
import type { StyleLineage } from "@/domain/styles/style";
import type { TechniqueCategory } from "@/domain/techniques/technique";
import type { KihonMovement } from "@/domain/training/training";

/** Textos em português para os valores do domínio. */
export const kataGroupLabel: Record<KataGroup, { name: string; kanji: string; description: string }> = {
  heian: { name: "Heian", kanji: "平安", description: "As cinco katas de base, o primeiro ciclo do Shotokan." },
  tekki: { name: "Tekki", kanji: "鉄騎", description: "Katas laterais em kiba-dachi, que fortalecem a base." },
  intermediate: { name: "Intermediárias", kanji: "中級", description: "As katas dos exames de faixa marrom e preta." },
  advanced: { name: "Avançadas", kanji: "上級", description: "Katas superiores, estudadas a partir do shodan." },
  fundamental: { name: "Fundamentais", kanji: "基本", description: "Katas de base de outros estilos." },
  classical: { name: "Clássicas", kanji: "古典", description: "Katas tradicionais de outros estilos." },
};

export const techniqueCategoryLabel: Record<TechniqueCategory, { name: string; kanji: string; description: string }> = {
  dachi: { name: "Bases", kanji: "立", description: "Dachi: as posições dos pés e do quadril." },
  kamae: { name: "Guardas", kanji: "構", description: "Kamae: as posturas de prontidão." },
  tsuki: { name: "Socos", kanji: "突", description: "Tsuki: golpes diretos com o punho." },
  uchi: { name: "Golpes", kanji: "打", description: "Uchi: golpes circulares e de impacto." },
  uke: { name: "Defesas", kanji: "受", description: "Uke: bloqueios e desvios." },
  geri: { name: "Chutes", kanji: "蹴", description: "Geri: técnicas de perna." },
};

export const glossaryCategoryLabel: Record<GlossaryCategory, { name: string; kanji: string }> = {
  dojo: { name: "No dojo", kanji: "道場" },
  commands: { name: "Comandos", kanji: "号令" },
  counting: { name: "Contagem", kanji: "数" },
  directions: { name: "Direções", kanji: "方向" },
  concepts: { name: "Conceitos", kanji: "概念" },
  training: { name: "Treino", kanji: "稽古" },
  handWeapons: { name: "Armas das mãos", kanji: "手" },
  footWeapons: { name: "Armas dos pés", kanji: "足" },
  competition: { name: "Competição", kanji: "試合" },
  vitalPoints: { name: "Kyūsho", kanji: "急所" },
};

export const reviewStatusLabel: Record<ReviewStatus, string> = {
  draft: "Rascunho",
  pendingReview: "Aguardando revisão",
  reviewed: "Revisado",
};

export const sideLabel: Record<BodySide, string> = { none: "", left: "Esquerda", right: "Direita", both: "Ambos" };

export const levelLabel: Record<TargetLevel, string> = { none: "", jodan: "Jōdan", chudan: "Chūdan", gedan: "Gedan" };

export const sourceKindLabel: Record<SourceKind, string> = {
  book: "Livro",
  officialDocument: "Documento oficial",
  website: "Site",
  video: "Vídeo",
  article: "Artigo",
};

export const reliabilityLabel: Record<SourceReliability, string> = {
  primary: "Os próprios mestres e órgãos oficiais (Funakoshi, JKA, WKF).",
  technicalReference: "Referência técnica reconhecida.",
  historical: "Pesquisa histórica.",
  complementary: "Fonte complementar.",
};

type Described = { name: string; kanji: string; description: string };

export const masterEraLabel: Record<MasterEra, Described> = {
  okinawa: {
    name: "Os mestres de Okinawa",
    kanji: "沖縄",
    description: "Século XIX. A linha de Shuri, de onde vêm as katas e os princípios que Funakoshi levou ao Japão.",
  },
  foundation: {
    name: "A fundação do Shotokan",
    kanji: "創始",
    description: "Funakoshi leva o karatê a Tóquio e, com o filho Yoshitaka, dá ao Shotokan a forma que conhecemos.",
  },
  jkaFounders: {
    name: "Os fundadores da JKA",
    kanji: "協会",
    description: "Alunos de Funakoshi que organizaram o ensino depois da guerra, cada um à sua maneira.",
  },
  international: {
    name: "A expansão pelo mundo",
    kanji: "世界",
    description: "Instrutores formados no Japão que levaram o Shotokan às Américas, à Europa e à Ásia.",
  },
  styleFounders: {
    name: "Fundadores de outros estilos",
    kanji: "流祖",
    description: "Os mestres que deram origem aos outros grandes estilos de karatê.",
  },
};

export const historyEraLabel: Record<HistoryEra, { name: string; kanji: string }> = {
  okinawa: { name: "Okinawa", kanji: "沖縄" },
  japan: { name: "Japão", kanji: "日本" },
  modern: { name: "O karatê no mundo", kanji: "世界" },
  brazil: { name: "Karatê no Brasil", kanji: "伯国" },
};

export const preceptSetLabel: Record<PreceptSet, { name: string; kanji: string; description: string }> = {
  dojoKun: {
    name: "Dōjō Kun",
    kanji: "道場訓",
    description: "Os cinco preceitos recitados ao fim do treino, em pé ou em seiza, puxados pelo aluno mais graduado.",
  },
  nijuKun: {
    name: "Shōtō Nijū Kun",
    kanji: "松濤二十訓",
    description: "Os vinte princípios deixados por Gichin Funakoshi, que ligam a técnica ao modo de viver.",
  },
  itosu: {
    name: "Os dez preceitos de Itosu",
    kanji: "唐手心得十ヶ条",
    description:
      "Carta de Itosu Ankō de outubro de 1908, que propõe levar o karatê às escolas. É o texto mais antigo que explica para que serve o treino e como fazê-lo.",
  },
};

export const lineageLabel: Record<StyleLineage, string> = {
  shuriTe: "Shuri-te",
  nahaTe: "Naha-te",
  both: "Shuri-te e Naha-te",
  chinese: "Kenpō do sul da China",
};

export const ruleBookLabel: Record<RuleBook, { name: string; description: string }> = {
  wkf: { name: "WKF", description: "World Karate Federation: o regulamento olímpico, por pontos." },
  jka: { name: "JKA", description: "Japan Karate Association: shōbu ippon, o combate decidido por um golpe." },
  wukf: { name: "WUKF", description: "World Union of Karate-Do Federations: aqui, só a organização das provas e as regras de kata. Os pontos do kumite ficam para depois." },
};

export const kataListLevelLabel: Record<KataListLevel, { name: string; kanji: string; description: string }> = {
  shitei: { name: "Shitei", kanji: "指定", description: "Designadas: valem em todas as rodadas." },
  sentei: { name: "Sentei", kanji: "選定", description: "Selecionadas: entram a partir das rodadas de sentei." },
  tokui: { name: "Tokui", kanji: "得意", description: "Livre escolha: só nas rodadas de tokui." },
};

export const ruleTopicLabel: Record<RuleTopic, { name: string; kanji: string }> = {
  general: { name: "Área, tempo e arbitragem", kanji: "審" },
  kumite: { name: "Kumite", kanji: "組" },
  kata: { name: "Kata", kanji: "型" },
  penalties: { name: "Faltas e penalidades", kanji: "反" },
};

export const bodyRegionLabel: Record<BodyRegion, { name: string; anchor: string }> = {
  headAndNeck: { name: "Cabeça e pescoço", anchor: "cabeca" },
  trunk: { name: "Tronco", anchor: "tronco" },
  arms: { name: "Braços e mãos", anchor: "bracos" },
  legs: { name: "Pernas e pés", anchor: "pernas" },
  back: { name: "Costas", anchor: "costas" },
  other: { name: "Outros", anchor: "outros" },
};

export const kihonMovementLabel: Record<KihonMovement, { name: string; arrow: string }> = {
  stationary: { name: "No lugar", arrow: "•" },
  advancing: { name: "Avançando", arrow: "→" },
  retreating: { name: "Recuando", arrow: "←" },
};

export const deckLabel: Record<StudyDeck, { name: string; kanji: string }> = {
  glossary: { name: "Vocabulário do dojo", kanji: "語" },
  techniques: { name: "Técnicas", kanji: "技" },
  katas: { name: "Katas", kanji: "型" },
  counting: { name: "Contagem", kanji: "数" },
  bodyWeapons: { name: "Armas naturais", kanji: "拳" },
  vitalPoints: { name: "Kyūsho", kanji: "急" },
  competition: { name: "Competição", kanji: "試" },
};

export const drawModeLabel: Record<DrawMode, { name: string; description: string }> = {
  simple: { name: "Simples", description: "Qualquer kata, a cada giro." },
  noRepeat: { name: "Sem repetir", description: "Só repete depois que todas saírem." },
  sequence: { name: "Sequência", description: "Várias katas diferentes de uma vez." },
  competition: { name: "Competição", description: "Rodadas de torneio: kata apresentada não volta." },
  weighted: { name: "Pelo diário", description: "Quanto menos você treinou uma kata, mais chance ela tem." },
};

export const trainingFocusLabel: Record<TrainingFocus, string> = {
  kihon: "Kihon",
  kata: "Kata",
  kumite: "Kumite",
  physical: "Preparo físico",
  other: "Outro",
};

export const roleLabel: Record<Role, string> = {
  admin: "Administrador",
  reviewer: "Revisor",
  editor: "Editor",
};

export const roleDescription: Record<Role, string> = {
  admin: "Gerencia usuários e papéis.",
  reviewer: "Faixa preta que aprova ou devolve conteúdo.",
  editor: "Escreve conteúdo e envia para revisão.",
};

export const reportStatusLabel: Record<ReportStatus, string> = {
  open: "Para conferir",
  fixed: "Corrigido",
  dismissed: "Não era erro",
};

export const bunkaiKindLabel: Record<BunkaiKind, { name: string; description: string }> = {
  principle: { name: "Princípio", description: "Ideia geral para ler qualquer kata." },
  analysis: { name: "Análise", description: "Explicação de treino, para aprender o movimento (bunkai)." },
  application: { name: "Aplicação", description: "Uso real do movimento, como a fonte descreve (ōyō)." },
};

export const contentTypeLabel: Record<ContentType, string> = {
  kata: "Kata",
  technique: "Técnica",
  bunkai: "Bunkai",
  kihon: "Kihon",
  master: "Mestre",
  style: "Estilo",
  history: "História",
  precept: "Preceito",
  philosophyTopic: "Tema de filosofia",
  grading: "Graduação",
  glossary: "Glossário",
  competition: "Regra de competição",
  comparison: "Comparação WKF × JKA",
  kumite: "Kumite",
  kumiteRequirement: "Exame de kumite",
};

export const editorialActionLabel: Record<EditorialAction, string> = {
  submitted: "Enviado para revisão",
  approved: "Aprovado",
  changesRequested: "Devolvido para correção",
  edited: "Editado",
};

export const pendingCheckKindLabel: Record<PendingCheckKind, string> = {
  kataCount: "Contagem de movimentos",
  stepByStep: "Passo a passo",
  competitionRule: "Regra de competição",
  kumite: "Kumite",
  history: "Divergência histórica",
};

export const organizationRoleLabel: Record<OrganizationRole, string> = { member: "Aluno", responsible: "Responsável" };

export const examSectionLabel: Record<ExamSection, string> = {
  kihon: "Kihon",
  kata: "Kata",
  kumite: "Kumite",
  theory: "Teoria",
};

export const examScoreLabel: Record<ExamScore, string> = {
  insufficient: "Insuficiente",
  fair: "Regular",
  good: "Bom",
  excellent: "Ótimo",
};

export const examScoreClass: Record<ExamScore, string> = {
  insufficient: "text-shu-600 dark:text-shu-300",
  fair: "text-amber-700 dark:text-amber-300",
  good: "text-emerald-700 dark:text-emerald-300",
  excellent: "text-sky-700 dark:text-sky-300",
};

/** 2026-12-20 → 20/12/2026. */
export const formatDay = (day: string) => day.split("-").reverse().join("/");

export const philosophyTopicKindLabel: Record<PhilosophyTopicKind, { name: string; kanji: string; description: string }> = {
  name: {
    name: "O nome da arte",
    kanji: "空手道",
    description: "Como \u201cmão chinesa\u201d virou \u201cmão vazia\u201d, e o que cada caractere de karatê-dō quer dizer.",
  },
  budo: {
    name: "Budō, o caminho marcial",
    kanji: "武道",
    description: "O karatê-dō é uma das nove artes do budō japonês. O que o budō é, como as técnicas de guerra viraram caminho e a carta que orienta quem pratica.",
  },
  concept: {
    name: "Conceitos do caminho",
    kanji: "心構え",
    description: "Ideias que atravessam o treino de qualquer estilo: a atenção depois do golpe, a mente livre, as etapas do aprendizado.",
  },
  etiquette: {
    name: "Etiqueta do dojo",
    kanji: "礼法",
    description: "O porquê de cada gesto: o cumprimento, o seiza, o silêncio no começo do treino e as palavras ditas no dojo.",
  },
};
