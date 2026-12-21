import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/account/auth-form";
import { PageHero } from "@/components/content/page-hero";
import { useCases } from "@/composition/container";
import { safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Criar conta", robots: { index: false } };

export default function RegisterPage({ searchParams }: PageProps<"/conta/cadastrar">) {
  return (
    <>
      <PageHero
        eyebrow="入門 · Nyūmon"
        title="Criar conta"
        watermark="門"
        description="Uma conta serve para escrever e revisar conteúdo (quando um administrador der o papel) e para entrar na sua organização por convite."
      />
      <div className="container-page py-12">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/conta/cadastrar">["searchParams"] }) {
  const { proximo } = await searchParams;
  return (
    <AuthForm
      mode="register"
      next={safeNext(typeof proximo === "string" ? proximo : null)}
      google={useCases.signInWithGoogle.isAvailable}
    />
  );
}
