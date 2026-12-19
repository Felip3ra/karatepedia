import type { GlossaryCategory } from "@/domain/glossary/glossary-term";
import type { BodySide, KataGroup, TargetLevel } from "@/domain/katas/kata";
import type { ReviewStatus } from "@/domain/shared/review-status";
import type { SourceKind, SourceReliability } from "@/domain/sources/source";
import type { TechniqueCategory } from "@/domain/techniques/technique";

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
