import type { GlossaryCategory, GlossaryTerm } from "@/domain/glossary/glossary-term";
import type { Kata } from "@/domain/katas/kata";
import type { Source } from "@/domain/sources/source";
import type { Style } from "@/domain/styles/style";
import type { Technique } from "@/domain/techniques/technique";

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
}

export interface SourceRepository {
  list(): Promise<readonly Source[]>;
  findByIds(ids: readonly string[]): Promise<readonly Source[]>;
}
