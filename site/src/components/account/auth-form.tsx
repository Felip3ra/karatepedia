"use client";

import { useFormAction } from "@/lib/use-form-action";
import Link from "next/link";
import { registerAction, signInAction, type FormState } from "@/app/conta/actions";
import { Field, FormMessage } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MIN_PASSWORD_LENGTH } from "@/domain/accounts/account";

export function AuthForm({ mode, next }: { mode: "signIn" | "register"; next: string }) {
  const { state, pending, onSubmit } = useFormAction<FormState>(mode === "signIn" ? signInAction : registerAction, {});
  const isRegister = mode === "register";
  const query = next === "/conta" ? "" : `?proximo=${encodeURIComponent(next)}`;

  return (
    <form onSubmit={onSubmit} className="glass mx-auto w-full max-w-md space-y-5 rounded-3xl p-7 sm:p-8">
      <input type="hidden" name="proximo" value={next} />
      <FormMessage error={state.error} />
      {isRegister && (
        <Field label="Nome" htmlFor="displayName" hint="Aparece no histórico das revisões e na sua organização.">
          <Input id="displayName" name="displayName" autoComplete="name" required minLength={2} maxLength={80} />
        </Field>
      )}
      <Field label="E-mail" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field
        label="Senha"
        htmlFor="password"
        hint={isRegister ? `Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` : undefined}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
          minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
        />
      </Field>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Aguarde…" : isRegister ? "Criar conta" : "Entrar"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {isRegister ? "Já tem conta? " : "Ainda não tem conta? "}
        <Link
          href={`${isRegister ? "/conta/entrar" : "/conta/cadastrar"}${query}`}
          className="font-medium text-shu-600 hover:underline dark:text-shu-400"
        >
          {isRegister ? "Entrar" : "Criar uma conta"}
        </Link>
      </p>
    </form>
  );
}
