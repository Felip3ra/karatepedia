import type { Metadata } from "next";
import Link from "next/link";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { getGrading } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Graduação",
  description: "O programa de exames de faixa da JKA, do 10º kyū ao 10º dan: katas e kumite pedidos em cada graduação.",
};

export default async function GradingPage() {
  const { organizations, citations, reviewStatus } = await getGrading();

  return (
    <>
      <PageHero
        eyebrow="級・段 · Kyū e dan"
        title="Graduação"
        watermark="級"
        description="O que cada exame pede, do primeiro kyū (graus de aluno, que descem do 10º ao 1º) aos dan (graus de faixa preta, que sobem)."
      />
      <div className="container-page space-y-16 py-12">
        {organizations.map(({ organization, ranks }) => (
          <Section
            key={organization}
            id="programa"
            title={`Programa ${organization}`}
            lead="A cor das faixas varia de uma associação para outra, por isso a tabela traz só o grau. Katas com link têm página no site."
          >
            <ol className="relative space-y-3">
              {ranks.map((r) => (
                <li
                  key={r.id}
                  className={cn(
                    "grid gap-3 rounded-2xl p-5 sm:grid-cols-[9rem_1fr_1fr] sm:items-start",
                    r.isDan ? "bg-sumi-900 text-washi-50 ring-1 ring-kin-500/40 dark:bg-black/70" : "glass",
                  )}
                >
                  <div>
                    <p className="font-serif text-xl font-semibold">{r.rank}</p>
                    <p className={cn("text-xs uppercase tracking-wider", r.isDan ? "text-kin-300" : "text-muted-foreground")}>
                      {r.isDan ? "Faixa preta" : "Aluno"}
                    </p>
                  </div>
                  <div>
                    <p className={cn("eyebrow mb-1.5", r.isDan && "text-kin-300")}>Kata</p>
                    {r.katas.length > 0 ? (
                      <ul className="flex flex-wrap gap-1.5">
                        {r.katas.map((k) => (
                          <li key={k.name}>
                            {k.slug ? (
                              <Link
                                href={`/katas/${k.slug}`}
                                className={cn(
                                  "inline-block rounded-lg px-2.5 py-1 text-sm font-medium",
                                  r.isDan ? "bg-white/10 hover:bg-white/20" : "bg-shu-500/10 text-shu-700 hover:bg-shu-500/20 dark:text-shu-300",
                                )}
                              >
                                {k.name}
                              </Link>
                            ) : (
                              <span className={cn("inline-block rounded-lg px-2.5 py-1 text-sm", r.isDan ? "bg-white/5" : "bg-muted")}>{k.name}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm opacity-60">—</p>
                    )}
                  </div>
                  <div>
                    <p className={cn("eyebrow mb-1.5", r.isDan && "text-kin-300")}>Kumite</p>
                    <p className="text-sm">{r.kumite ?? <span className="opacity-60">—</span>}</p>
                    {r.notes && <p className={cn("mt-2 text-xs leading-relaxed", r.isDan ? "text-washi-200/80" : "text-muted-foreground")}>{r.notes}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        ))}
        <p className="text-sm text-muted-foreground">
          Vai prestar exame?{" "}
          <Link href="/graduacao/preparar" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
            Monte a sua lista de estudo
          </Link>
          . O detalhe dos ataques e defesas de cada exame está em{" "}
          <Link href="/kumite#exames" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
            Kumite
          </Link>
          .
        </p>
        <CitationList citations={citations} status={reviewStatus} />
      </div>
    </>
  );
}
