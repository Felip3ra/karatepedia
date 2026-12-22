import type { ReactNode } from "react";
import { SpeakButton } from "./speak-button";

interface PageHeroProps {
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** Kanji grande e translúcido ao fundo. */
  readonly watermark?: string;
  /** Termo japonês do título: põe ao lado o botão de ouvir a pronúncia. */
  readonly speak?: string;
  readonly children?: ReactNode;
}

export function PageHero({ eyebrow, title, description, watermark, speak, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      {watermark && (
        <div
          aria-hidden
          className="pointer-events-none absolute -right-6 top-1/2 -translate-y-1/2 select-none font-serif text-[9rem] font-bold leading-none text-sumi-900/[0.04] sm:text-[13rem] dark:text-white/[0.035]"
        >
          {watermark}
        </div>
      )}
      <div className="container-page relative animate-fade-up py-14 sm:py-16">
        <p className="eyebrow flex items-center gap-3">
          <svg viewBox="0 0 40 8" className="h-2 w-8 text-shu-500" aria-hidden>
            <path d="M1 5.5C9 2 20 1.5 39 3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {eyebrow}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
          {speak && <SpeakButton romaji={speak} className="size-10 rounded-full border border-border/60 [&_svg]:size-5" />}
        </div>
        {description && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
