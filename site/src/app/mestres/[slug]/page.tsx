import { ArrowDownIcon, CalendarIcon, MapPinIcon, StarIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Ref } from "@/application/use-cases/shared";
import { Callout } from "@/components/content/callout";
import { CitationList } from "@/components/content/citation-list";
import { CreditedPicture } from "@/components/content/credited-picture";
import { DetailSkeleton } from "@/components/content/detail-skeleton";
import { OnThisPage } from "@/components/content/on-this-page";
import { PageHero } from "@/components/content/page-hero";
import { ReviewBadge } from "@/components/content/review-badge";
import { Section } from "@/components/content/section";
import { Timeline } from "@/components/heritage/timeline";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getMaster, getMasterCatalog } from "@/lib/content";
import { masterEraLabel } from "@/lib/labels";

export async function generateStaticParams() {
  return (await getMasterCatalog()).flatMap((e) => e.masters.map((m) => ({ slug: m.slug })));
}

export async function generateMetadata({ params }: PageProps<"/mestres/[slug]">): Promise<Metadata> {
  const master = await getMaster((await params).slug);
  if (!master) return {};
  return { title: `${master.name.romaji} (${master.name.kanji})`, description: `${master.role}. ${master.summary}`.slice(0, 160) };
}

export default function MasterPage({ params }: PageProps<"/mestres/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <MasterView params={params} />
    </Suspense>
  );
}

async function MasterView({ params }: { params: Promise<{ slug: string }> }) {
  const m = await getMaster((await params).slug);
  if (!m) notFound();
  const era = masterEraLabel[m.era];
  const hasLineage = m.teacherRefs.length > 0 || m.students.length > 0 || m.founded.length > 0;

  return (
    <>
      <PageHero
        eyebrow={`${era.kanji} · ${era.name}`}
        watermark={m.name.kanji.slice(0, 2)}
        speak={m.name.romaji}
        title={
          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            {m.name.romaji}
            <span className="kanji text-3xl text-shu-500 sm:text-4xl" lang="ja">
              {m.name.kanji}
            </span>
          </span>
        }
        description={m.role}
      >
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/mestres" />}>Mestres</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href={`/mestres#${m.era}`} />}>{era.name}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{m.name.romaji}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="glass inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono tabular-nums">
            <CalendarIcon className="size-4 text-shu-500" aria-hidden />
            {m.lifespan}
          </span>
          {m.birthplace && (
            <span className="glass inline-flex items-center gap-2 rounded-xl px-3 py-1.5">
              <MapPinIcon className="size-4 text-shu-500" aria-hidden />
              {m.birthplace}
            </span>
          )}
          <ReviewBadge status={m.reviewStatus} />
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-14">
          <div className="space-y-5">
            <p className="text-lg leading-relaxed">{m.summary}</p>
            {m.dateNote && <Callout title="Sobre as datas">{m.dateNote}</Callout>}
          </div>

          {m.biography.length > 0 && (
            <Section id="biografia" title="Biografia" kanji="伝">
              <div className="space-y-8">
                {m.biography.map((b) => (
                  <div key={b.title}>
                    <h3 className="font-serif text-xl font-semibold">{b.title}</h3>
                    {b.text.split(/\n{2,}/).map((p) => (
                      <p key={p.slice(0, 48)} className="mt-3 leading-relaxed text-muted-foreground">
                        {p}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {m.highlights.length > 0 && (
            <Section id="destaques" title="Destaques">
              <ul className="space-y-3">
                {m.highlights.map((h) => (
                  <li key={h} className="glass flex gap-3 rounded-xl p-4 text-sm leading-relaxed">
                    <StarIcon className="mt-0.5 size-4 shrink-0 text-kin-500" aria-hidden />
                    {h}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {hasLineage && (
            <Section id="linhagem" title="Linhagem" kanji="系">
              <div className="glass flex flex-col items-center gap-3 rounded-2xl p-6 text-center">
                {m.teacherRefs.length > 0 && (
                  <>
                    <LineageRow label="Treinou com" refs={m.teacherRefs} href="/mestres" />
                    <ArrowDownIcon className="size-4 text-muted-foreground" aria-hidden />
                  </>
                )}
                <p className="rounded-xl bg-shu-500 px-4 py-2 font-serif text-lg font-semibold text-white">{m.name.romaji}</p>
                {m.students.length > 0 && (
                  <>
                    <ArrowDownIcon className="size-4 text-muted-foreground" aria-hidden />
                    <LineageRow label="Alunos" refs={m.students} href="/mestres" />
                  </>
                )}
                {m.founded.length > 0 && <LineageRow label="Fundou" refs={m.founded} href="/estilos" />}
              </div>
            </Section>
          )}

          {m.timeline.length > 0 && (
            <Section id="historia" title="Na história" kanji="史">
              <Timeline events={m.timeline} />
            </Section>
          )}

          <CitationList citations={m.citationViews} status={m.reviewStatus} />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {m.picture && <CreditedPicture picture={m.picture} alt={`Retrato de ${m.name.romaji}`} />}
          <OnThisPage
            headings={[
              ...(m.biography.length > 0 ? [{ id: "biografia", label: "Biografia" }] : []),
              ...(m.highlights.length > 0 ? [{ id: "destaques", label: "Destaques" }] : []),
              ...(hasLineage ? [{ id: "linhagem", label: "Linhagem" }] : []),
              ...(m.timeline.length > 0 ? [{ id: "historia", label: "Na história" }] : []),
              ...(m.citationViews.length > 0 ? [{ id: "referencias", label: "Referências" }] : []),
            ]}
          />
        </aside>
      </div>
    </>
  );
}

function LineageRow({ label, refs, href }: { label: string; refs: readonly Ref[]; href: string }) {
  return (
    <div>
      <p className="eyebrow mb-2">{label}</p>
      <ul className="flex flex-wrap justify-center gap-2">
        {refs.map((r) => (
          <li key={r.slug}>
            <Link href={`${href}/${r.slug}`} className="inline-block rounded-xl border border-border bg-background px-3 py-1.5 text-sm hover:border-shu-500 hover:text-shu-600 dark:hover:text-shu-400">
              {r.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
