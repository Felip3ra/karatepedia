"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/lib/navigation";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Marca a seção atual. Fica atrás de um Suspense: em rotas dinâmicas o caminho só existe na requisição. */
export function MainNav({ items }: { items: readonly NavItem[] }) {
  return <MainNavLinks items={items} pathname={usePathname()} />;
}

/** Os mesmos links sem item ativo: o fallback estático do cabeçalho. */
export function MainNavLinks({ items, pathname }: { items: readonly NavItem[]; pathname: string }) {
  return (
    <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
      {items
        .filter((item) => !item.soon)
        .map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(pathname, item.href) ? "page" : undefined}
            className={cn(
              "group relative rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              "aria-[current=page]:text-foreground",
            )}
          >
            <span className="kanji mr-1.5 text-shu-500/70 transition-colors group-hover:text-shu-500">{item.kanji}</span>
            {item.label}
            <span className="absolute inset-x-3 -bottom-px h-0.5 origin-left scale-x-0 rounded-full bg-shu-500 transition-transform group-aria-[current=page]:scale-x-100" />
          </Link>
        ))}
    </nav>
  );
}
