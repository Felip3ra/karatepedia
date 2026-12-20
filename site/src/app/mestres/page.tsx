import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { MasterAvatar } from "@/components/heritage/master-avatar";
import { getMasterCatalog } from "@/lib/content";
import { masterEraLabel } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Mestres",
  description: "De Matsumura e Itosu a Funakoshi, Nakayama e os fundadores dos outros estilos: quem fez o karatê, geração por geração.",
};

export default async function MastersPage() {
  const eras = await getMasterCatalog();

  return (
    <>
      <PageHero
        eyebrow="師範 · Shihan"
        title="Mestres"
        watermark="師"
        description="Quem formou o karatê, geração por geração: os mestres de Okinawa, a fundação do Shotokan, a JKA e os fundadores dos outros estilos."
      />
      <div className="container-page space-y-16 py-12">
        {eras.map(({ era, masters }) => {
          const label = masterEraLabel[era];
          return (
            <Section key={era} id={era} title={label.name} kanji={label.kanji} lead={label.description}>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {masters.map((m) => (
                  <li key={m.slug}>
                    <Link href={`/mestres/${m.slug}`} className="glass lift flex h-full items-center gap-4 rounded-2xl p-4">
                      <MasterAvatar picture={m.picture} kanji={m.name.kanji} name={m.name.romaji} className="size-16 shrink-0 text-lg" />
                      <div className="min-w-0">
                        <p className="font-serif text-lg font-semibold leading-tight">{m.name.romaji}</p>
                        <p className="kanji text-sm text-muted-foreground" lang="ja">
                          {m.name.kanji} <span className="font-mono font-normal tabular-nums">· {m.lifespan}</span>
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{m.role}</p>
                        {m.picture && (
                          <p className="mt-1 truncate text-[0.65rem] text-muted-foreground/70">
                            Foto: {m.picture.author} · {m.picture.license}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          );
        })}
      </div>
    </>
  );
}
