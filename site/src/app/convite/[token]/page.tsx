import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminSkeleton } from "@/components/admin/admin-page";
import { PageHero } from "@/components/content/page-hero";
import { AcceptInviteButton } from "@/components/organizations/accept-invite-button";
import { buttonVariants } from "@/components/ui/button";
import { useCases } from "@/composition/container";
import { formatDay } from "@/lib/labels";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Convite", robots: { index: false } };

export default function InvitePage({ params }: PageProps<"/convite/[token]">) {
  return (
    <>
      <PageHero eyebrow="招待 · Shōtai" title="Convite" watermark="招" />
      <div className="container-page py-12">
        <Suspense fallback={<AdminSkeleton />}>
          <Invite params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Invite({ params }: Pick<PageProps<"/convite/[token]">, "params">) {
  const { token } = await params;
  const user = await getCurrentUser();
  const result = await useCases.getInvite.execute(user, token);
  if (!result.ok)
    return (
      <div className="glass max-w-xl rounded-3xl p-7">
        <p className="font-serif text-xl font-semibold">Convite indisponível</p>
        <p className="mt-1 text-sm text-muted-foreground">{result.error}</p>
      </div>
    );
  const invite = result.value;
  const back = encodeURIComponent(`/convite/${token}`);
  return (
    <div className="glass max-w-xl space-y-5 rounded-3xl p-7">
      <div>
        <p className="eyebrow">{invite.acronym}</p>
        <p className="mt-1 font-serif text-2xl font-semibold">{invite.name}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Você foi convidado para entrar como aluno. O convite vale até {formatDay(invite.expiresOn)}.
        </p>
      </div>
      {invite.alreadyMember ? (
        <Link href={`/organizacoes/${invite.slug}`} className={buttonVariants({ size: "lg" })}>
          Você já faz parte: abrir
        </Link>
      ) : user ? (
        <AcceptInviteButton token={token} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Link href={`/conta/cadastrar?proximo=${back}`} className={buttonVariants({ size: "lg" })}>
            Criar conta
          </Link>
          <Link href={`/conta/entrar?proximo=${back}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
            Já tenho conta
          </Link>
        </div>
      )}
    </div>
  );
}
