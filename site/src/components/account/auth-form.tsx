"use client";

import { useFormAction } from "@/lib/use-form-action";
import Link from "next/link";
import { registerAction, signInAction, type FormState } from "@/app/conta/actions";
import { Field, FormMessage } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MIN_PASSWORD_LENGTH } from "@/domain/accounts/account";

export function AuthForm({
  mode,
  next,
  google = false,
  canReset = false,
  notice,
}: {
  mode: "signIn" | "register";
  next: string;
  /** Mostra "Entrar com o Google" (só quando as credenciais existem no servidor). */
  google?: boolean;
  /** Mostra "Esqueci a senha" (só quando o site consegue enviar e-mail). */
  canReset?: boolean;
  notice?: string;
}) {
  const { state, pending, onSubmit } = useFormAction<FormState>(mode === "signIn" ? signInAction : registerAction, {});
  const isRegister = mode === "register";
  const query = next === "/conta" ? "" : `?proximo=${encodeURIComponent(next)}`;

  return (
    <form onSubmit={onSubmit} className="glass mx-auto w-full max-w-md space-y-5 rounded-3xl p-7 sm:p-8">
      <input type="hidden" name="proximo" value={next} />
      <FormMessage error={state.error ?? notice} />
      {google && (
        <>
          <a
            href={`/conta/google${next === "/conta" ? "" : `?proximo=${encodeURIComponent(next)}`}`}
            className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-border bg-background text-sm font-medium shadow-xs transition-colors hover:bg-muted"
          >
            <GoogleMark />
            {isRegister ? "Criar conta com o Google" : "Entrar com o Google"}
          </a>
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="h-px flex-1 bg-border" />
            ou com e-mail
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}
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
      {!isRegister && canReset && (
        <p className="-mt-2 text-right text-sm">
          <Link href="/conta/esqueci" className="text-muted-foreground hover:text-shu-600 hover:underline dark:hover:text-shu-400">
            Esqueci a senha
          </Link>
        </p>
      )}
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

/** Marca do Google nas cores oficiais, como pedem as diretrizes de marca do botão "Sign in with Google". */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
