import { LogOutIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOutAction } from "@/app/conta/actions";
import { PageHero } from "@/components/content/page-hero";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isStaff } from "@/domain/accounts/account";
import { roleLabel } from "@/lib/labels";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Minha conta", robots: { index: false } };

export default function AccountPage() {
  return (
    <>
      <PageHero eyebrow="会員 · Kaiin" title="Minha conta" watermark="会" />
      <div className="container-page py-12">
        <Suspense fallback={<Skeleton className="h-48 max-w-xl rounded-3xl" />}>
          <Account />
        </Suspense>
      </div>
    </>
  );
}

async function Account() {
  const user = await requireUser("/conta");
  return (
    <div className="glass max-w-xl space-y-6 rounded-3xl p-7">
      <div>
        <p className="font-serif text-2xl font-semibold">{user.displayName}</p>
        <p className="text-sm text-muted-foreground">{user.email}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {user.roles.length === 0 ? (
          <span className="text-sm text-muted-foreground">
            Sem papel na equipe editorial. Um administrador pode liberar o acesso.
          </span>
        ) : (
          user.roles.map((r) => (
            <span key={r} className="rounded-full bg-shu-500/10 px-3 py-1 text-xs font-medium text-shu-700 dark:text-shu-300">
              {roleLabel[r]}
            </span>
          ))
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {isStaff(user) && (
          <Link href="/admin" className={buttonVariants()}>
            <ShieldCheckIcon /> Painel editorial
          </Link>
        )}
        <Link href="/organizacoes" className={buttonVariants({ variant: "outline" })}>
          <UsersIcon /> Organizações
        </Link>
        <form action={signOutAction}>
          <Button type="submit" variant="ghost">
            <LogOutIcon /> Sair
          </Button>
        </form>
      </div>
    </div>
  );
}
