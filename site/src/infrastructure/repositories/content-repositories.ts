import { asc, eq, inArray } from "drizzle-orm";
import type {
  GlossaryRepository,
  KataRepository,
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
