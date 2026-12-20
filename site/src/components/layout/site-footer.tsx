import Link from "next/link";
import { footerNav } from "@/lib/navigation";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t print:hidden border-border/60 bg-washi-100/50 dark:bg-sumi-900/40">
      <div className="container-page grid gap-10 py-14 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="space-y-4">
          <Brand />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Enciclopédia de karatê com foco no Shotokan. Todo conteúdo cita suas fontes; imagens e vídeos vêm de fontes
            livres ou de canais oficiais, sempre com crédito.
          </p>
        </div>
        {footerNav.map((group) => (
          <div key={group.title}>
            <p className="eyebrow mb-3">{group.title}</p>
            <ul className="space-y-2 text-sm">
              {group.items.map((item) => (
                <li key={item.href}>
                  {item.soon ? (
                    <span className="text-muted-foreground/50">{item.label}</span>
                  ) : (
                    <Link href={item.href} className="text-muted-foreground transition-colors hover:text-shu-600 dark:hover:text-shu-400">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60">
        <p className="container-page py-5 text-xs text-muted-foreground">
          Conteúdo de estudo. Na dúvida, a palavra final é sempre do seu sensei. <span className="kanji ml-1">押忍</span>
        </p>
      </div>
    </footer>
  );
}
