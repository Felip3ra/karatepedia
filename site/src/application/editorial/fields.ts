import { z } from "zod";
import type { EditableType } from "@/domain/editorial/editorial";

/**
 * O que cada editor pode mudar, com os limites de tamanho. Campos opcionais vazios viram nulo;
 * listas ignoram linhas em branco.
 */
const text = (label: string, max: number) =>
  z.string().trim().min(1, { error: `Preencha: ${label}.` }).max(max, { error: `${label}: no máximo ${max} caracteres.` });
const optional = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `${label}: no máximo ${max} caracteres.` })
    .transform((v) => v || null)
    .nullable()
    .default(null);
const lines = (label: string, max: number) =>
  z
    .array(z.string().trim().max(max, { error: `${label}: cada linha com no máximo ${max} caracteres.` }))
    .transform((items) => items.filter(Boolean));
const year = (label: string) =>
  z
    .number({ error: `${label}: use um ano válido.` })
    .int()
    .min(1000, { error: `${label}: use um ano entre 1000 e 2100.` })
    .max(2100, { error: `${label}: use um ano entre 1000 e 2100.` })
    .nullable();
const term = z.object({
  kanji: z.string().trim().max(60, { error: "Kanji: no máximo 60 caracteres." }),
  romaji: text("nome em romaji", 120),
  translation: z.string().trim().max(200, { error: "Tradução: no máximo 200 caracteres." }),
});

export const EDIT_FIELDS = {
  kata: z.object({
    name: term,
    description: text("descrição", 2000),
    formerName: optional("outros nomes", 120),
    meaning: optional("significado do nome", 1500),
    origin: lines("origem", 1500),
    debate: optional("lenda e divergências", 1500),
    embusenShape: optional("forma do embusen", 40),
    movementCount: z
      .number({ error: "Informe a quantidade de movimentos." })
      .int()
      .min(0)
      .max(200, { error: "Quantidade de movimentos: até 200." }),
  }),
  technique: z.object({
    name: term,
    summary: text("resumo", 2000),
    contactSurface: optional("superfície de contato", 120),
    styleNote: optional("nota de estilo", 1000),
    executionSteps: lines("passos de execução", 500),
    commonErrors: lines("erros comuns", 500),
  }),
  master: z.object({
    name: term,
    role: text("papel do mestre", 200),
    birthYear: year("Nascimento"),
    deathYear: year("Morte"),
    birthplace: optional("local de nascimento", 200),
    summary: text("resumo", 3000),
    dateNote: optional("nota sobre as datas", 500),
    highlights: lines("destaques", 500),
    teachers: lines("professores", 120),
  }),
  style: z.object({
    name: term,
    founder: text("fundador", 200),
    origin: optional("origem", 200),
    description: text("descrição", 3000),
    traits: lines("características", 500),
    kataNote: optional("nota sobre as katas", 500),
  }),
  glossary: z.object({
    term,
    definition: text("definição", 2000),
    seeAlso: optional("veja também", 120),
  }),
  competition: z.object({
    title: text("título", 160),
    summary: text("resumo", 2000),
    points: lines("pontos", 600),
    note: optional("aviso", 1000),
  }),
  kumite: z.object({
    name: term,
    summary: text("resumo", 2000),
    points: lines("pontos", 600),
    note: optional("aviso", 1000),
  }),
} satisfies Record<EditableType, z.ZodType>;

export type EditFields<T extends EditableType> = z.input<(typeof EDIT_FIELDS)[T]>;

/** Tipos que aceitam foto (Wikimedia Commons) e vídeo (YouTube). */
export const PICTURE_TYPES: readonly EditableType[] = ["technique", "master", "style"];
export const VIDEO_TYPES: readonly EditableType[] = ["kata"];
