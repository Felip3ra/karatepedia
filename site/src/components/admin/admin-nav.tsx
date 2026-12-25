"use client";

import {
  BookPlusIcon,
  ClipboardCheckIcon,
  FlagIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  MessageSquareWarningIcon,
  PencilLineIcon,
  UsersRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Visão geral", icon: LayoutDashboardIcon, exact: true },
  { href: "/admin/revisao", label: "Revisão", icon: ClipboardCheckIcon },
  { href: "/admin/editar", label: "Editar conteúdo", icon: PencilLineIcon },
  { href: "/admin/conferir", label: "Conferir", icon: FlagIcon },
  { href: "/admin/avisos", label: "Avisos de erro", icon: MessageSquareWarningIcon },
  { href: "/admin/historico", label: "Histórico", icon: HistoryIcon },
  { href: "/admin/fontes/nova", label: "Nova fonte", icon: BookPlusIcon },
  { href: "/admin/usuarios", label: "Usuários", icon: UsersRoundIcon },
];

export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />;
}

/** Fallback estático (sem item ativo) enquanto o caminho não chega. */
export function AdminNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Painel editorial" className="-mx-1 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
              active
                ? "bg-shu-500/10 font-medium text-shu-700 dark:text-shu-300"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
