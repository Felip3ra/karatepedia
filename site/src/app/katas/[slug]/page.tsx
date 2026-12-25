import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DetailSkeleton } from "@/components/content/detail-skeleton";
import { Callout } from "@/components/content/callout";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { ReviewCallout } from "@/components/review/review-callout";
import { ReviewBadge } from "@/components/content/review-badge";
import { VideoEmbed } from "@/components/content/video-embed";
import { EmbusenPlayer } from "@/components/katas/embusen-player";
import { KataBunkai } from "@/components/katas/bunkai";
import { MovementList } from "@/components/katas/movement-list";
import { SequenceGuard } from "@/components/katas/sequence-guard";
import { OnThisPage } from "@/components/content/on-this-page";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getKata, getKataBunkai, getKataCatalog } from "@/lib/content";
import { kataGroupLabel, kataListLevelLabel, ruleBookLabel } from "@/lib/labels";

export async function generateStaticParams() {
  const catalog = await getKataCatalog();
  return catalog.groups.flatMap((g) => g.katas.map((k) => ({ slug: k.slug })));
}

export async function generateMetadata({ params }: PageProps<"/katas/[slug]">): Promise<Metadata> {
  const kata = await getKata((await params).slug);
  if (!kata) return {};
  return {
    title: `${kata.name.romaji} (${kata.name.kanji})`,
    description: `${kata.name.romaji}, "${kata.name.translation}": ${kata.movementCount} movimentos. ${kata.description.slice(0, 120)}`,
  };
}

export default function KataPage({ params }: PageProps<"/katas/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <KataDetailsView params={params} />
    </Suspense>
  );
}

async function KataDetailsView({ params }: { params: Promise<{ slug: string }> }) {
  const kata = await getKata((await params).slug);
  if (!kata) notFound();
  const bunkai = await getKataBunkai(kata.slug);

  return (
    <>
      <PageHero
        eyebrow={`${kataGroupLabel[kata.group].name}${kata.style ? ` · ${kata.style.name}` : ""}`}
        watermark={kata.name.kanji}
        speak={kata.name.romaji}
        title={
          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            {kata.name.romaji}
            <span className="kanji text-3xl text-shu-500 sm:text-4xl" lang="ja">
              {kata.name.kanji}
            </span>
          </span>
        }
        description={<span className="italic">“{kata.name.translation}”</span>}
      >
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/katas" />}>Katas</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{kata.name.romaji}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <dl className="flex flex-wrap gap-3">
          <Fact label="Movimentos" value={kata.movementCount} />
          {kata.embusenShape && <Fact label="Embusen" value={kata.embusenShape} />}
          {kata.kiai.length > 0 && <Fact label="Kiai" value={kata.kiai.map((n) => `nº ${n}`).join(" e ")} />}
          {kata.competition.map((c) => (
            <Fact
              key={c.book}
              label={`Competição ${ruleBookLabel[c.book].name}`}
              value={
                <Link href={`/regras#katas-${c.book}-${kata.style?.slug}`} className="hover:underline" title="Ver a lista de katas de competição">
                  {c.levels.map((l) => kataListLevelLabel[l].name).join(" e ")}
                </Link>
              }
            />
          ))}
          <div className="flex items-center">
            <ReviewBadge status={kata.reviewStatus} />
          </div>
        </dl>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-12">
          <section aria-labelledby="sobre">
            <h2 id="sobre" className="section-title">
              Sobre a kata
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
              {kata.description.split(/\n{2,}/).map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
          </section>

          {(kata.meaning || kata.origin.length > 0) && (
            <section aria-labelledby="nome-e-historia">
              <h2 id="nome-e-historia" className="section-title">
                Nome e história
              </h2>
              <div className="mt-4 space-y-5 text-base leading-relaxed text-muted-foreground">
                {kata.meaning && (
                  <div className="glass rounded-2xl p-5">
                    <p className="eyebrow mb-2">O que o nome quer dizer</p>
                    <p>{kata.meaning}</p>
                    {kata.formerName && (
                      <p className="mt-3 text-sm">
                        <span className="font-semibold text-foreground">Outros nomes:</span> {kata.formerName}
                      </p>
                    )}
                  </div>
                )}
                {kata.origin.map((p) => (
                  <p key={p.slice(0, 48)}>{p}</p>
                ))}
                {kata.debate && <Callout title="Lenda ou fato?">{kata.debate}</Callout>}
              </div>
            </section>
          )}

          {kata.video && (
            <section aria-labelledby="video">
              <h2 id="video" className="section-title mb-4">
                Vídeo
              </h2>
              <VideoEmbed video={kata.video} title={`${kata.name.romaji} em vídeo`} />
            </section>
          )}

          {kata.movements.length > 0 ? (
            <section aria-labelledby="passo-a-passo" className="space-y-6">
              <h2 id="passo-a-passo" className="section-title">
                Passo a passo
              </h2>
              <EmbusenPlayer kata={kata.slug} movements={kata.movements} />
              <SequenceGuard>
                <MovementList kata={{ slug: kata.slug, name: kata.name.romaji }} movements={kata.movements} />
              </SequenceGuard>
            </section>
          ) : (
            <p className="glass rounded-2xl p-6 text-sm text-muted-foreground">
              O passo a passo desta kata ainda não foi escrito. Ele só entra no site depois de conferido nas fontes.
            </p>
          )}

          {bunkai.length > 0 && (
            <section aria-labelledby="bunkai">
              <h2 id="bunkai" className="section-title mb-4 scroll-mt-24">
                Bunkai
              </h2>
              <KataBunkai items={bunkai} />
            </section>
          )}

          <CitationList citations={kata.citations} status={kata.reviewStatus} />
          <ReviewCallout type="kata" slug={kata.slug} title={kata.name.romaji} status={kata.reviewStatus} />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <OnThisPage
            headings={[
              { id: "sobre", label: "Sobre a kata" },
              ...(kata.meaning || kata.origin.length > 0 ? [{ id: "nome-e-historia", label: "Nome e história" }] : []),
              ...(kata.video ? [{ id: "video", label: "Vídeo" }] : []),
              ...(kata.movements.length > 0 ? [{ id: "passo-a-passo", label: "Passo a passo" }] : []),
              ...(bunkai.length > 0 ? [{ id: "bunkai", label: "Bunkai" }] : []),
              ...(kata.citations.length > 0 ? [{ id: "referencias", label: "Referências" }] : []),
            ]}
          />
          {kata.techniques.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h2 className="font-serif text-lg font-semibold">Técnicas da kata</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {kata.techniques.map((t) => (
                  <li key={t.slug} className="flex items-center justify-between gap-2">
                    <Link href={`/tecnicas/${t.slug}`} className="hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                      {t.name}
                    </Link>
                    <span className="rounded-full bg-muted px-2 text-xs tabular-nums text-muted-foreground">{t.count}×</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <nav aria-label="Ordem de estudo" className="grid gap-3">
            {kata.previous && (
              <Link href={`/katas/${kata.previous.slug}`} className="glass lift group rounded-2xl p-4 text-sm">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowLeftIcon className="size-3.5" /> Anterior
                </span>
                <span className="mt-1 block font-semibold">{kata.previous.name.romaji}</span>
              </Link>
            )}
            {kata.next && (
              <Link href={`/katas/${kata.next.slug}`} className="glass lift group rounded-2xl p-4 text-right text-sm">
                <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                  Próxima <ArrowRightIcon className="size-3.5" />
                </span>
                <span className="mt-1 block font-semibold">{kata.next.name.romaji}</span>
              </Link>
            )}
          </nav>
        </aside>
      </div>
    </>
  );
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="glass rounded-xl px-4 py-2">
      <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
