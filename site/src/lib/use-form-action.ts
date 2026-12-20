"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/**
 * useActionState sem o reset automático do React 19: quem errou um campo não perde o que digitou.
 * Envia também o botão que submeteu (name/value), para formulários com mais de uma ação.
 */
export function useFormAction<S extends object>(action: (state: S, form: FormData) => Promise<S>, initial: S) {
  const [state, dispatch, pending] = useActionState<S, FormData>(action, initial as Awaited<S>);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => dispatch(data));
  };
  return { state, pending, onSubmit };
}
