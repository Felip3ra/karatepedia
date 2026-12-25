import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminSkeleton } from "@/components/admin/admin-page";
import { PageHero } from "@/components/content/page-hero";
import { AcceptReviewerInviteButton } from "@/components/review/accept-reviewer-invite-button";
import { buttonVariants } from "@/components/ui/button";
import { useCases } from "@/composition/container";
import { canReview } from "@/domain/accounts/account";
import { formatDay } from "@/lib/labels";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Convite para revisor", robots: { index: false } };

export default function ReviewerInvitePage({ params }: PageProps<"/convite/revisor/[token]">) {
  return (
    <>
      <PageHero eyebrow="招待 · Shōtai" title="Convite para revisor" watermark="校" />
      <div className="container-page py-12">
        <Suspense fallback={<AdminSkeleton />}>
          <Invite params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Invite({ params }: Pick<PageProps<"/convite/revisor/[token]">, "params">) {
  const { token } = await params;
  const user = await getCurrentUser();
  const invite = await useCases.getReviewerInvite.execute(token);
  if (!invite.ok)
    return (
      <div className="glass max-w-xl rounded-3xl p-7">
        <p className="font-serif text-xl font-semibold">Convite indisponível</p>
        <p className="mt-1 text-sm text-muted-foreground">{invite.error}</p>
      </div>
    );
  const back = encodeURIComponent(`/convite/revisor/${token}`);
  return (
    <div className="glass max-w-xl space-y-5 rounded-3xl p-7">
      <div>
        <p className="font-serif text-2xl font-semibold">{invite.value.createdBy} convidou você para revisar o Karatepedia</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Como revisor, você confere as katas e técnicas, aprova o que está certo e devolve o que precisa mudar. O seu nome fica no histórico do que
          aprovar. O convite serve para uma pessoa e vale até {formatDay(invite.value.expiresAt.toISOString().slice(0, 10))}.
        </p>
      </div>
      {canReview(user) ? (
        <Link href="/admin/revisao" className={buttonVariants({ size: "lg" })}>
          Você já é revisor: abrir a fila
        </Link>
      ) : user ? (
        <AcceptReviewerInviteButton token={token} />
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
