import { CheckIcon, MapPinIcon, UserIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CitationList } from "@/components/content/citation-list";
import { CreditedPicture } from "@/components/content/credited-picture";
import { DetailSkeleton } from "@/components/content/detail-skeleton";
import { OnThisPage } from "@/components/content/on-this-page";
import { PageHero } from "@/components/content/page-hero";
import { ReviewBadge } from "@/components/content/review-badge";
import { Section } from "@/components/content/section";
import { Timeline } from "@/components/heritage/timeline";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getStyle, getStyleCatalog } from "@/lib/content";
import { lineageLabel } from "@/lib/labels";

export async function generateStaticParams() {
  return (await getStyleCatalog()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/estilos/[slug]">): Promise<Metadata> {
  const style = await getStyle((await params).slug);
  if (!style) return {};
  return { title: `${style.name.romaji} (${style.name.kanji})`, description: style.description.slice(0, 160) };
}

export default function StylePage({ params }: PageProps<"/estilos/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <StyleView params={params} />
    </Suspense>
  );
}

async function StyleView({ params }: { params: Promise<{ slug: string }> }) {
  const s = await getStyle((await params).slug);
  if (!s) notFound();

  return (
    <>
      <PageHero
        eyebrow={`流 · ${lineageLabel[s.lineage]}`}
        watermark={s.name.kanji}
        speak={s.name.romaji}
        title={
          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            {s.name.romaji}
            <span className="kanji text-3xl text-shu-500 sm:text-4xl" lang="ja">
              {s.name.kanji}
            </span>
          </span>
        }
        description={<span className="italic">“{s.name.translation}”</span>}
      >
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/estilos" />}>Estilos</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{s.name.romaji}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="glass inline-flex items-center gap-2 rounded-xl px-3 py-1.5">
            <UserIcon className="size-4 text-shu-500" aria-hidden />
            {s.founderMaster ? (
              <Link href={`/mestres/${s.founderMaster.slug}`} className="font-semibold hover:underline">
                {s.founder}
              </Link>
            ) : (
              <strong className="font-semibold">{s.founder}</strong>
            )}
          </span>
          <ReviewBadge status={s.reviewStatus} />
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-14">
          <div className="space-y-5">
            <p className="text-lg leading-relaxed">{s.description}</p>
            {s.origin && (
              <p className="flex gap-2 text-sm text-muted-foreground">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-shu-500" aria-hidden />
                {s.origin}
              </p>
            )}
          </div>

          {s.picture && <CreditedPicture picture={s.picture} alt={s.name.romaji} />}

          {s.traits.length > 0 && (
            <Section id="caracteristicas" title="Características">
              <ul className="grid gap-3 sm:grid-cols-2">
                {s.traits.map((t) => (
                  <li key={t} className="glass flex gap-3 rounded-xl p-4 text-sm leading-relaxed">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-shu-500" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(s.katas.length > 0 || s.kataNote) && (
            <Section id="katas" title="Katas" kanji="型" lead={s.kataNote}>
              {s.katas.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {s.katas.map((k) => (
                    <li key={k.slug}>
                      <Link href={`/katas/${k.slug}`} className="glass lift inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm">
                        <span className="kanji text-shu-500" lang="ja">
                          {k.kanji}
                        </span>
                        {k.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          )}

          {s.timeline.length > 0 && (
            <Section id="historia" title="Na história" kanji="史">
              <Timeline events={s.timeline} />
            </Section>
          )}

          <CitationList citations={s.citationViews} status={s.reviewStatus} />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <OnThisPage
            headings={[
              ...(s.traits.length > 0 ? [{ id: "caracteristicas", label: "Características" }] : []),
              ...(s.katas.length > 0 || s.kataNote ? [{ id: "katas", label: "Katas" }] : []),
              ...(s.timeline.length > 0 ? [{ id: "historia", label: "Na história" }] : []),
              ...(s.citationViews.length > 0 ? [{ id: "referencias", label: "Referências" }] : []),
            ]}
          />
        </aside>
      </div>
    </>
  );
}
