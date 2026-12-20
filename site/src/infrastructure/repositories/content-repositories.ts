import { asc, eq, inArray } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import type {
  GlossaryRepository,
  KataRepository,
  ListRepository,
  SourceRepository,
  StyleRepository,
  TechniqueRepository,
} from "@/application/ports/repositories";
import type { GlossaryCategory, GlossaryTerm } from "@/domain/glossary/glossary-term";
import type { Kata } from "@/domain/katas/kata";
import type { Source } from "@/domain/sources/source";
import type { Style } from "@/domain/styles/style";
import type { Technique } from "@/domain/techniques/technique";
import type { Database } from "../db/client";
import { glossaryTerms, katas, sources, styles, techniques } from "../db/schema";

/** As linhas do banco já têm o formato do domínio: os repositórios só consultam. */
type Connect = () => Promise<Database>;

export class DrizzleKataRepository implements KataRepository {
  constructor(private readonly db: Connect) {}

  async list(): Promise<readonly Kata[]> {
    return (await this.db()).select().from(katas);
  }

  async findBySlug(slug: string): Promise<Kata | null> {
    const [row] = await (await this.db()).select().from(katas).where(eq(katas.slug, slug)).limit(1);
    return row ?? null;
  }
}

export class DrizzleTechniqueRepository implements TechniqueRepository {
  constructor(private readonly db: Connect) {}

  async list(): Promise<readonly Technique[]> {
    return (await this.db()).select().from(techniques);
  }

  async findBySlug(slug: string): Promise<Technique | null> {
    const [row] = await (await this.db()).select().from(techniques).where(eq(techniques.slug, slug)).limit(1);
    return row ?? null;
  }
}

export class DrizzleGlossaryRepository implements GlossaryRepository {
  constructor(private readonly db: Connect) {}

  async list(categories?: readonly GlossaryCategory[]): Promise<readonly GlossaryTerm[]> {
    const query = (await this.db()).select().from(glossaryTerms);
    const rows = categories ? await query.where(inArray(glossaryTerms.category, [...categories])) : await query;
    return rows;
  }
}

export class DrizzleStyleRepository implements StyleRepository {
  constructor(private readonly db: Connect) {}

  async list(): Promise<readonly Style[]> {
    return (await this.db()).select().from(styles).orderBy(asc(styles.order));
  }

  async findBySlug(slug: string): Promise<Style | null> {
    const [row] = await (await this.db()).select().from(styles).where(eq(styles.slug, slug)).limit(1);
    return row ?? null;
  }
}

export class DrizzleSourceRepository implements SourceRepository {
  constructor(private readonly db: Connect) {}

  async list(): Promise<readonly Source[]> {
    return (await this.db()).select().from(sources).orderBy(asc(sources.title));
  }

  async findByIds(ids: readonly string[]): Promise<readonly Source[]> {
    if (ids.length === 0) return [];
    return (await this.db()).select().from(sources).where(inArray(sources.id, [...ids]));
  }
}

/**
 * Repositório genérico para as tabelas cujo conteúdo é lido inteiro.
 * O tipo de domínio T é o próprio formato da linha (ver schema.ts), por isso a conversão é direta.
 */
export class DrizzleListRepository<T> implements ListRepository<T> {
  constructor(
    protected readonly db: Connect,
    protected readonly table: PgTable,
  ) {}

  async list(): Promise<readonly T[]> {
    return (await (await this.db()).select().from(this.table)) as T[];
  }
}

/** Repositório genérico com busca pelo slug, para as tabelas que têm página por item. */
export class DrizzleSlugRepository<T> extends DrizzleListRepository<T> {
  constructor(
    db: Connect,
    table: PgTable & { slug: PgColumn },
  ) {
    super(db, table);
  }

  async findBySlug(slug: string): Promise<T | null> {
    const table = this.table as PgTable & { slug: PgColumn };
    const [row] = await (await this.db()).select().from(table).where(eq(table.slug, slug)).limit(1);
    return (row as T | undefined) ?? null;
  }
}
