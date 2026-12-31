import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { BunkaiSafety, BunkaiSources } from "@/components/katas/bunkai";
import { getBunkaiPage } from "@/lib/content";

export const metadata: Metadata = {
  title: "Bunkai",
  description: "Para que serve cada movimento da kata: como ler o bunkai, a diferença entre análise e aplicação, e as katas já explicadas.",
};

export default async function BunkaiPage() {
  const { principles, katas } = await getBunkaiPage();
  return (
    <>
      <PageHero
        eyebrow="分解 · Bunkai"
        title="Bunkai"
        speak="Bunkai"
        watermark="分"
        description="Para que serve cada movimento da kata. Não existe uma resposta única: aqui você vê quem ensina cada leitura e onde ela foi publicada."
      />
      <div className="container-page space-y-14 py-12">
        <Section id="katas" title="Katas com bunkai" lead="A lista cresce conforme achamos explicações em fontes confiáveis.">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {katas.map((k) => (
              <li key={k.slug}>
                <Link href={`/katas/${k.slug}#bunkai`} className="glass lift flex items-baseline justify-between gap-3 rounded-2xl p-5">
                  <span>
                    <span className="block font-serif text-lg font-semibold">{k.name.romaji}</span>
                    <span className="text-sm text-muted-foreground" lang="ja">{k.name.kanji}</span>
                  </span>
                  <span className="text-sm text-muted-foreground">{k.count === 1 ? "1 explicação" : `${k.count} explicações`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
        <Section id="principios" title="Como ler uma kata" lead="Ideias que ajudam a entender qualquer movimento.">
          <ol className="grid gap-4 md:grid-cols-2">
            {principles.map((p, i) => (
              <li key={p.slug} id={p.slug} className="glass scroll-mt-24 space-y-3 rounded-2xl p-6">
                <p className="font-mono text-xs text-shu-500">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="font-serif text-xl font-semibold">{p.title}</h3>
                {p.paragraphs.map((text) => (
                  <p key={text} className="text-sm leading-relaxed">{text}</p>
                ))}
                {p.note && <p className="text-sm text-muted-foreground">{p.note}</p>}
                <BunkaiSources item={p} />
              </li>
            ))}
          </ol>
        </Section>
        <BunkaiSafety />
      </div>
    </>
  );
}
