import type { Picture } from "@/domain/shared/values";
import { cn } from "@/lib/utils";

/** Retrato redondo do mestre; sem foto livre, o nome em kanji faz as vezes de retrato. */
export function MasterAvatar({ picture, kanji, name, className }: { picture: Picture | null; kanji: string; name: string; className?: string }) {
  if (picture) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- imagem externa do Commons, exibida como está
      <img src={picture.url} alt={name} loading="lazy" className={cn("rounded-full bg-muted object-cover object-top ring-2 ring-border", className)} />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "kanji flex items-center justify-center rounded-full bg-gradient-to-br from-shu-500/15 to-kin-500/10 text-shu-600 ring-2 ring-border dark:text-shu-400",
        className,
      )}
      lang="ja"
    >
      {kanji.slice(0, 2)}
    </span>
  );
}
