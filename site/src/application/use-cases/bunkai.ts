import type { Bunkai } from "@/domain/katas/bunkai";
import { compareByLearningOrder } from "@/domain/katas/kata";
import type { JapaneseTerm } from "@/domain/shared/values";
import type { CitationResolver, CitationView } from "../citations";
import type { BunkaiRepository, KataRepository } from "../ports/repositories";

export type BunkaiView = Omit<Bunkai, "citations"> & { readonly citations: readonly CitationView[] };

export interface BunkaiPageView {
  readonly principles: readonly BunkaiView[];
  readonly katas: readonly { readonly slug: string; readonly name: JapaneseTerm; readonly count: number }[];
}

const byOrder = (a: Bunkai, b: Bunkai) => a.order - b.order;

/** Aplicações dos movimentos de uma kata, cada uma com as suas fontes. */
export class GetKataBunkai {
  constructor(
    private readonly bunkai: BunkaiRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(kataSlug: string): Promise<readonly BunkaiView[]> {
    const own = (await this.bunkai.list()).filter((b) => b.kataSlug === kataSlug).sort(byOrder);
    return Promise.all(own.map(async (b) => ({ ...b, citations: await this.citations.resolve(b.citations) })));
  }
}

/** Página do bunkai: os princípios e as katas que já têm aplicações. */
export class GetBunkaiPage {
  constructor(
    private readonly bunkai: BunkaiRepository,
    private readonly katas: KataRepository,
    private readonly citations: CitationResolver,
  ) {}

  async execute(): Promise<BunkaiPageView> {
    const [all, katas] = await Promise.all([this.bunkai.list(), this.katas.list()]);
    const principles = all.filter((b) => b.kind === "principle").sort(byOrder);
    return {
      principles: await Promise.all(principles.map(async (b) => ({ ...b, citations: await this.citations.resolve(b.citations) }))),
      katas: [...katas]
        .sort(compareByLearningOrder)
        .map((k) => ({ slug: k.slug, name: k.name, count: all.filter((b) => b.kataSlug === k.slug).length }))
        .filter((k) => k.count > 0),
    };
  }
}
