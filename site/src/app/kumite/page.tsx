import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@/components/content/callout";
import { CitationList } from "@/components/content/citation-list";
import { PageHero } from "@/components/content/page-hero";
import { Section } from "@/components/content/section";
import { SpeakButton } from "@/components/content/speak-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getKumite } from "@/lib/content";

export const metadata: Metadata = {
  title: "Kumite",
  description: "As formas de kumite do Shotokan, do gohon kumite ao jiyū kumite, e o que cada exame de faixa pede.",
};

export default async function KumitePage() {
  const { forms, requirements, citations, reviewStatus } = await getKumite();

  return (
    <>
      <PageHero
        eyebrow="組手 · Kumite"
        title="Kumite"
        watermark="組"
        description="O treino com parceiro avança do combinado ao livre: primeiro a distância e o trabalho de pés, depois o tempo, e por fim a liberdade."
      />
      <div className="container-page space-y-16 py-12">
        <Section id="formas" title="Formas, em ordem de aprendizado" kanji="形">
          <ol className="relative grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {forms.map((f, i) => (
              <li key={f.slug} id={f.slug} className="glass lift scroll-mt-24 rounded-2xl p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs text-shu-500">Etapa {i + 1}</span>
                  <span className="kanji text-2xl text-shu-500/80" lang="ja">
                    {f.name.kanji}
                  </span>
                </div>
                <h3 className="mt-2 flex items-center gap-1 font-serif text-xl font-semibold">
                  {f.name.romaji}
                  <SpeakButton romaji={f.name.romaji} />
                </h3>
                <p className="text-sm italic text-muted-foreground">{f.name.translation}</p>
                <p className="mt-3 text-sm leading-relaxed">{f.summary}</p>
                {f.points.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm">
                    {f.points.map((p) => (
                      <li key={p} className="flex gap-2 leading-relaxed">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-shu-500" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                {f.note && (
                  <div className="mt-4">
                    <Callout kind="check">{f.note}</Callout>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </Section>

        <Section id="exames" title="O que cada exame pede" kanji="審" lead="Programa da JKA. As graduações completas estão em Graduação.">
          <div className="glass overflow-hidden rounded-2xl">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-40">Graduação</TableHead>
                  <TableHead className="w-48">Forma</TableHead>
                  <TableHead>Ataques e observações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requirements.map((r) => (
                  <TableRow key={r.id} className="align-top">
                    <TableCell className="font-medium whitespace-normal">{r.level}</TableCell>
                    <TableCell className="whitespace-normal">
                      {r.form ? (
                        <a href={`#${r.form.slug}`} className="text-shu-600 hover:underline dark:text-shu-400">
                          {r.form.name}
                        </a>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-normal">
                      <ul className="flex flex-wrap gap-1.5">
                        {r.attacks.map((a) => (
                          <li key={a} className="rounded-md bg-muted px-2 py-0.5 text-xs">
                            {a}
                          </li>
                        ))}
                      </ul>
                      {r.note && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{r.note}</p>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Veja também{" "}
            <Link href="/graduacao" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
              Graduação
            </Link>{" "}
            e{" "}
            <Link href="/regras" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
              Regras de competição
            </Link>
            .
          </p>
        </Section>

        <CitationList citations={citations} status={reviewStatus} />
      </div>
    </>
  );
}
