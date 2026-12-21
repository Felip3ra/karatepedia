import type { Metadata } from "next";
import { RequestResetForm } from "@/components/account/password-reset-forms";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = { title: "Esqueci a senha", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <>
      <PageHero
        eyebrow="鍵 · Kagi"
        title="Esqueci a senha"
        watermark="鍵"
        description="Informe o e-mail da sua conta. Enviamos um link para você escolher uma nova senha."
      />
      <div className="container-page py-12">
        <RequestResetForm />
      </div>
    </>
  );
}
