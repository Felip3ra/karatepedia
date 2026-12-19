import Link from "next/link";

/** Logotipo: o ensō (círculo zen a pincel) com o nome e o título em japonês. */
export function Brand() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Karatepedia, página inicial">
      <svg viewBox="0 0 40 40" className="size-8 text-shu-500 transition-transform duration-500 group-hover:rotate-12" aria-hidden>
        <path
          d="M33 14.5A15 15 0 1 0 31.5 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-lg font-bold tracking-tight">Karatepedia</span>
        <span className="kanji text-[0.65rem] tracking-[0.35em] text-muted-foreground">空手道百科</span>
      </span>
    </Link>
  );
}
