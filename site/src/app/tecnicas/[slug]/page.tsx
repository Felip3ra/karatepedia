import { AlertTriangleIcon, CheckCircle2Icon, HandIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailSkeleton } from "@/components/content/detail-skeleton";
import { CitationList } from "@/components/content/citation-list";
import { CreditedPicture } from "@/components/content/credited-picture";
import { PageHero } from "@/components/content/page-hero";
import { OnThisPage } from "@/components/content/on-this-page";
import { TechniqueFigure } from "@/components/techniques/technique-figure";
import { ReviewCallout } from "@/components/review/review-callout";
import { ReviewBadge } from "@/components/content/review-badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getTechnique, getTechniqueCatalog } from "@/lib/content";
import { techniqueCategoryLabel } from "@/lib/labels";

export async function generateStaticParams() {
  const categories = await getTechniqueCatalog();
  return categories.flatMap((c) => c.techniques.map((t) => ({ slug: t.slug })));
}

export async function generateMetadata({ params }: PageProps<"/tecnicas/[slug]">): Promise<Metadata> {
  const technique = await getTechnique((await params).slug);
  if (!technique) return {};
  return {
    title: `${technique.name.romaji} (${technique.name.kanji})`,
    description: `${technique.name.romaji}, "${technique.name.translation}": ${technique.summary.slice(0, 140)}`,
  };
}

export default function TechniquePage({ params }: PageProps<"/tecnicas/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <TechniqueDetailsView params={params} />
    </Suspense>
  );
}

async function TechniqueDetailsView({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTechnique((await params).slug);
  if (!t) notFound();
  const category = techniqueCategoryLabel[t.category];

  return (
    <>
      <PageHero
        eyebrow={`${category.kanji} · ${category.name}`}
        watermark={t.name.kanji}
        speak={t.name.romaji}
        title={
          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            {t.name.romaji}
            <span className="kanji text-3xl text-shu-500 sm:text-4xl" lang="ja">
              {t.name.kanji}
            </span>
          </span>
        }
        description={<span className="italic">“{t.name.translation}”</span>}
      >
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/tecnicas" />}>Técnicas</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href={`/tecnicas#${t.category}`} />}>{category.name}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t.name.romaji}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-wrap items-center gap-3">
          {t.contactSurface && (
            <span className="glass inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm">
              <HandIcon className="size-4 text-shu-500" aria-hidden />
              Acerta com: <strong className="font-semibold">{t.contactSurface}</strong>
            </span>
          )}
          <ReviewBadge status={t.reviewStatus} />
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-12">
          <p className="text-lg leading-relaxed">{t.summary}</p>

          <TechniqueFigure slug={t.slug} name={t.name.romaji} />

          {t.picture && <CreditedPicture picture={t.picture} alt={t.picture.caption || t.name.romaji} paper className="max-w-md" />}

          {t.executionSteps.length > 0 && (
            <section aria-labelledby="execucao">
              <h2 id="execucao" className="section-title">
                Como executar
              </h2>
              <ol className="mt-6 space-y-3">
                {t.executionSteps.map((step, i) => (
                  <li key={step} className="glass flex gap-4 rounded-xl p-4">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-shu-500 text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {t.commonErrors.length > 0 && (
            <section aria-labelledby="erros">
              <h2 id="erros" className="section-title">
                Erros comuns
              </h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {t.commonErrors.map((e) => (
                  <li key={e} className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-50/70 p-4 text-sm leading-relaxed dark:bg-amber-500/5">
                    <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
                    {e}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {t.styleNote && (
            <p className="glass rounded-2xl border-l-4 border-l-shu-500 p-5 text-sm leading-relaxed text-muted-foreground">{t.styleNote}</p>
          )}

          <CitationList citations={t.citations} status={t.reviewStatus} />
          <ReviewCallout type="technique" slug={t.slug} title={t.name.romaji} status={t.reviewStatus} />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <OnThisPage
            headings={[
              ...(t.executionSteps.length > 0 ? [{ id: "execucao", label: "Como executar" }] : []),
              ...(t.commonErrors.length > 0 ? [{ id: "erros", label: "Erros comuns" }] : []),
              ...(t.citations.length > 0 ? [{ id: "referencias", label: "Referências" }] : []),
            ]}
          />
          {t.usedIn.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h2 className="font-serif text-lg font-semibold">Aparece nas katas</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {t.usedIn.map((k) => (
                  <li key={k.slug} className="flex items-center justify-between gap-2">
                    <Link href={`/katas/${k.slug}`} className="inline-flex items-center gap-1.5 hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                      <CheckCircle2Icon className="size-3.5 text-emerald-600" aria-hidden />
                      {k.name}
                    </Link>
                    <span className="rounded-full bg-muted px-2 text-xs tabular-nums text-muted-foreground">{k.times}×</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {t.related.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <h2 className="font-serif text-lg font-semibold">Outras {category.name.toLowerCase()}</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {t.related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/tecnicas/${r.slug}`} className="hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                      {r.name.romaji}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
