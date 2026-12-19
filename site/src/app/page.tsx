import { ArrowRightIcon, BookMarkedIcon, ShieldCheckIcon, VideoIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getKataCatalog, getTechniqueCatalog } from "@/lib/content";
import { kataGroupLabel } from "@/lib/labels";

const sections = [
  { href: "/katas", kanji: "型", title: "Katas", text: "Cada kata com embusen, passo a passo, vídeo oficial e fontes." },
  { href: "/tecnicas", kanji: "技", title: "Técnicas", text: "Bases, defesas, socos e chutes: como executar e os erros comuns." },
  { href: "/glossario", kanji: "語", title: "Glossário", text: "Os termos do dojo, comandos, contagem e conceitos, com kanji." },
] as const;

const principles = [
  { icon: ShieldCheckIcon, title: "Sempre com fontes", text: "Cada página lista as referências: os mestres, a JKA, a WKF e pesquisas históricas." },
  { icon: VideoIcon, title: "Vídeos oficiais", text: "Só incorporamos vídeos de canais oficiais, com crédito e link para o original." },
  { icon: BookMarkedIcon, title: "Revisão por senseis", text: "O conteúdo passa por revisão, e o selo mostra em que etapa cada página está." },
] as const;

export default async function HomePage() {
  const [catalog, techniques] = await Promise.all([getKataCatalog(), getTechniqueCatalog()]);
  const heian = catalog.groups.find((g) => g.group === "heian")?.katas ?? [];
  const kataCount = catalog.groups.reduce((n, g) => n + g.katas.length, 0);
  const techniqueCount = techniques.reduce((n, c) => n + c.techniques.length, 0);

  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-40 -top-40 size-[34rem] rounded-full bg-shu-500/10 blur-3xl" />
          <div className="absolute -left-32 top-48 size-[26rem] rounded-full bg-kin-400/10 blur-3xl" />
        </div>
        <div className="container-page grid items-center gap-12 py-20 lg:grid-cols-[1.2fr_1fr] lg:py-28">
          <div className="animate-fade-up">
            <p className="eyebrow">Shotokan · 松濤館</p>
            <h1 className="mt-4 text-5xl font-bold leading-[1.05] sm:text-6xl">
              O caminho das <span className="text-shu-500">mãos vazias</span>, explicado com fontes.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Katas movimento a movimento, técnicas com execução e erros comuns, e o vocabulário do dojo. Tudo citado, de
              Funakoshi aos regulamentos atuais.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/katas" className={buttonVariants({ className: "h-11 px-6 text-base shadow-lg shadow-shu-500/20" })}>
                Explorar as katas <ArrowRightIcon />
              </Link>
              <Link href="/glossario" className={buttonVariants({ variant: "outline", className: "h-11 px-6 text-base" })}>
                Abrir o glossário
              </Link>
            </div>
            <dl className="mt-12 flex gap-10">
              {[
                [kataCount, "katas"],
                [techniqueCount, "técnicas"],
                [catalog.styles.length, "estilos"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-serif text-3xl font-bold">{value}</dd>
                  <dd className="text-sm text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div aria-hidden className="relative hidden aspect-square lg:block">
            <svg viewBox="0 0 200 200" className="absolute inset-0 size-full text-shu-500 drop-shadow-xl">
              <path d="M168 72A76 76 0 1 0 160 138" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" opacity="0.9" />
            </svg>
            <span className="kanji absolute inset-0 flex items-center justify-center text-[9rem] text-sumi-900 dark:text-washi-50">空手</span>
          </div>
        </div>
      </section>

      <section className="container-page">
        <div className="grid gap-5 md:grid-cols-3">
          {sections.map((s, i) => (
            <Link
              key={s.href}
              href={s.href}
              style={{ animationDelay: `${i * 80}ms` }}
              className="glass lift group relative animate-fade-up overflow-hidden rounded-2xl p-7"
            >
              <span aria-hidden className="kanji absolute -right-3 -top-6 text-8xl text-shu-500/10 transition-colors group-hover:text-shu-500/20">
                {s.kanji}
              </span>
              <h2 className="text-2xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-shu-600 dark:text-shu-400">
                Abrir <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {heian.length > 0 && (
        <section className="container-page mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{kataGroupLabel.heian.kanji} · Por onde começar</p>
              <h2 className="section-title mt-2">As cinco Heian</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">{kataGroupLabel.heian.description}</p>
            </div>
            <Link href="/katas" className="text-sm font-semibold text-shu-600 hover:underline dark:text-shu-400">
              Ver todas as katas →
            </Link>
          </div>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {heian.map((k, i) => (
              <li key={k.slug}>
                <Link href={`/katas/${k.slug}`} className="glass lift group flex h-full flex-col rounded-2xl p-5">
                  <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                  <span className="kanji mt-3 text-3xl">{k.name.kanji}</span>
                  <span className="mt-2 font-semibold">{k.name.romaji}</span>
                  <span className="mt-auto pt-4 text-xs text-muted-foreground">{k.movementCount} movimentos</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="container-page mt-24">
        <div className="grid gap-8 rounded-3xl bg-sumi-900 p-8 text-washi-100 sm:p-12 md:grid-cols-3 dark:bg-sumi-900/60 dark:ring-1 dark:ring-sumi-800">
          {principles.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="size-6 text-shu-400" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-sumi-200">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
