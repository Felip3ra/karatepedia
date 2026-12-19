/** Loading personalizado: um ensō sendo traçado a pincel. */
export function InkLoader({ label = "Carregando…" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-4 py-24 text-shu-500">
      <svg viewBox="0 0 100 100" className="size-16" aria-hidden>
        <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="7" />
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="280"
          className="origin-center -rotate-90 animate-brush"
        />
      </svg>
      <p className="text-xs font-medium uppercase tracking-[0.3em]">{label}</p>
    </div>
  );
}
