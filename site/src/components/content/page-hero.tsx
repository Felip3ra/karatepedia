import type { ReactNode } from "react";

interface PageHeroProps {
  readonly eyebrow: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** Kanji grande e translúcido ao fundo. */
  readonly watermark?: string;
  readonly children?: ReactNode;
}

export function PageHero({ eyebrow, title, description, watermark, children }: PageHeroProps) {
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
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
