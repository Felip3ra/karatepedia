"use client";

import Link from "next/link";
import { requestPasswordResetAction, resetPasswordAction, type FormState } from "@/app/conta/actions";
import { Field, FormMessage } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MIN_PASSWORD_LENGTH } from "@/domain/accounts/account";
import { useFormAction } from "@/lib/use-form-action";

const formClass = "glass mx-auto w-full max-w-md space-y-5 rounded-3xl p-7 sm:p-8";

export function RequestResetForm() {
  const { state, pending, onSubmit } = useFormAction<FormState>(requestPasswordResetAction, {});
  return (
    <form onSubmit={onSubmit} className={formClass}>
      <FormMessage error={state.error} message={state.message} />
      <Field label="E-mail da conta" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Enviando…" : "Enviar o link"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Lembrou?{" "}
        <Link href="/conta/entrar" className="font-medium text-shu-600 hover:underline dark:text-shu-400">
          Entrar
        </Link>
      </p>
    </form>
  );
}

export function NewPasswordForm({ token }: { token: string }) {
  const { state, pending, onSubmit } = useFormAction<FormState>(resetPasswordAction, {});
  return (
    <form onSubmit={onSubmit} className={formClass}>
      <input type="hidden" name="token" value={token} />
      <FormMessage error={state.error} />
      <Field label="Nova senha" htmlFor="password" hint={`Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} />
      </Field>
      <Field label="Repita a nova senha" htmlFor="confirm">
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} />
      </Field>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar a nova senha"}
      </Button>
    </form>
  );
}
