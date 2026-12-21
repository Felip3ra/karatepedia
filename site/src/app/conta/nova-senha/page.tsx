import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NewPasswordForm } from "@/components/account/password-reset-forms";
import { PageHero } from "@/components/content/page-hero";

/** O token está no endereço: sem referrer, ele não vaza para outros sites. */
export const metadata: Metadata = { title: "Nova senha", robots: { index: false }, referrer: "no-referrer" };

export default function NewPasswordPage({ searchParams }: PageProps<"/conta/nova-senha">) {
  return (
    <>
      <PageHero eyebrow="鍵 · Kagi" title="Nova senha" watermark="鍵" description="Escolha a nova senha da sua conta." />
      <div className="container-page py-12">
        <Suspense>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/conta/nova-senha">["searchParams"] }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token)
    return (
      <p className="glass mx-auto max-w-md rounded-3xl p-7 text-center text-sm">
        Este link está incompleto.{" "}
        <Link href="/conta/esqueci" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
          Peça um novo
        </Link>
        .
      </p>
    );
  return <NewPasswordForm token={token} />;
}
