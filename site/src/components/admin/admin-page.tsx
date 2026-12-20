import { ShieldAlertIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Cabeçalho das páginas do painel; o conteúdo, que lê a sessão, entra atrás de um Suspense. */
export function AdminPage({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </header>
      <Suspense fallback={<AdminSkeleton />}>{children}</Suspense>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="space-y-3" aria-busy>
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-16 rounded-2xl" />
      <Skeleton className="h-16 rounded-2xl" />
    </div>
  );
}

export function AccessDenied({ what = "esta página" }: { what?: string }) {
  return (
    <div className="glass flex max-w-xl flex-col items-start gap-4 rounded-3xl p-7">
      <ShieldAlertIcon className="size-8 text-shu-500" aria-hidden />
      <div>
        <p className="font-serif text-xl font-semibold">Acesso restrito</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Sua conta não tem o papel necessário para {what}. Peça a um administrador.
        </p>
      </div>
      <Link href="/conta" className={buttonVariants({ variant: "outline" })}>
        Minha conta
      </Link>
    </div>
  );
}

/** Chip de filtro que é um link (funciona sem JavaScript e fica no histórico do navegador). */
export function FilterChip({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={
        active
          ? "rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background"
          : "rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
      }
    >
      {children}
    </Link>
  );
}
