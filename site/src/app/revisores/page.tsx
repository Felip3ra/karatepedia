import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { ShareLink } from "@/components/review/share-link";
import { getKataCatalog, getTechniqueCatalog } from "@/lib/content";

export const metadata: Metadata = {
  title: "Para instrutores",
  description: "Como um sensei pode conferir e aprovar as katas e técnicas do Karatepedia, e como avisar um erro.",
};

const MESSAGE =
  "Sensei, o Karatepedia é uma enciclopédia de karatê gratuita e sem fins lucrativos. Você poderia conferir se as katas e as técnicas estão certas?";

const steps = [
  { title: "Abra uma kata que você ensina", text: "Siga o passo a passo com o boneco e compare com o que você faz e com as suas referências." },
  { title: "Aponte o que estiver errado", text: "Cada movimento tem uma bandeira. Toque nela e diga como é o certo. Não precisa de conta, e o nome é opcional." },
  {
    title: "Aprove o que estiver certo",
    text: "Quem aprova é faixa preta com papel de revisor. O administrador manda um convite por link; depois de criar a conta, a página aprovada passa a mostrar “Revisado”.",
  },
];

export default async function ReviewersPage() {
  const [catalog, categories] = await Promise.all([getKataCatalog(), getTechniqueCatalog()]);
  const katas = catalog.groups.flatMap((g) => g.katas);
  const techniques = categories.flatMap((c) => c.techniques);
  const reviewed = (list: readonly { reviewStatus: string }[]) => list.filter((i) => i.reviewStatus === "reviewed").length;
  const totals = [
    { label: "katas revisadas", done: reviewed(katas), of: katas.length, href: "/katas" },
    { label: "técnicas revisadas", done: reviewed(techniques), of: techniques.length, href: "/tecnicas" },
  ];

  return (
    <>
      <PageHero
        eyebrow="校閲 · Kōetsu"
        title="Para instrutores"
        watermark="校"
        description="Os textos vêm de livros e documentos oficiais, mas kata se confere com quem ensina. Se você é sensei, a sua revisão é o que falta aqui."
      >
        <ShareLink path="/revisores" text={MESSAGE} label="Mandar para o meu sensei" />
      </PageHero>
      <div className="container-page space-y-14 py-12">
        <div className="grid gap-4 sm:grid-cols-2">
          {totals.map((t) => (
            <Link key={t.label} href={t.href} className="glass lift rounded-2xl p-6">
              <p className="font-serif text-4xl font-semibold tabular-nums">
                {t.done} <span className="text-xl text-muted-foreground">de {t.of}</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{t.label}</p>
            </Link>
          ))}
        </div>
        <Section id="como" title="Como ajudar">
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="glass rounded-2xl p-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-shu-500 text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 font-serif text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </>
  );
}
