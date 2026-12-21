import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/account/auth-form";
import { PageHero } from "@/components/content/page-hero";
import { useCases } from "@/composition/container";
import { safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default function SignInPage({ searchParams }: PageProps<"/conta/entrar">) {
  return (
    <>
      <PageHero
        eyebrow="入門 · Nyūmon"
        title="Entrar"
        watermark="門"
        description="Para a equipe editorial e para os membros das organizações. Ler o site não precisa de conta."
      />
      <div className="container-page py-12">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/conta/entrar">["searchParams"] }) {
  const { proximo, erro } = await searchParams;
  return (
    <AuthForm
      mode="signIn"
      next={safeNext(typeof proximo === "string" ? proximo : null)}
      google={useCases.signInWithGoogle.isAvailable}
      canReset={useCases.requestPasswordReset.isAvailable}
      notice={erro === "google" ? "Não foi possível entrar com o Google. Tente de novo." : undefined}
    />
  );
}
