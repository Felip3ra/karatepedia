"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { organizationAction, type OrgFormState } from "@/app/organizacoes/actions";
import { Button } from "@/components/ui/button";
import { useFormAction } from "@/lib/use-form-action";
import { cn } from "@/lib/utils";

interface OrgFormProps {
  readonly slug: string;
  readonly kind: string;
  readonly hidden?: Record<string, string>;
  readonly submitLabel: ReactNode;
  readonly variant?: "default" | "outline" | "ghost" | "secondary" | "destructive";
  readonly size?: "default" | "sm" | "xs" | "icon-sm";
  /** Pergunta de confirmação antes de enviar (ações que apagam algo). */
  readonly confirm?: string;
  /** Limpa os campos depois de salvar (formulários de "adicionar"). */
  readonly resetOnSuccess?: boolean;
  readonly className?: string;
  readonly buttonLabel?: string;
  readonly children?: ReactNode;
}

/** Formulário de um comando do responsável. O resultado aparece num aviso; a página se atualiza sozinha. */
export function OrgForm(props: OrgFormProps) {
  const { state, pending, onSubmit } = useFormAction<OrgFormState>(organizationAction.bind(null, props.slug), {});
  const form = useRef<HTMLFormElement>(null);
  const { resetOnSuccess } = props;

  useEffect(() => {
    if (state.error) toast.error(state.error);
    else if (state.message) {
      toast.success(state.message);
      if (resetOnSuccess) form.current?.reset();
    }
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={form}
      className={cn(props.className)}
      onSubmit={(e) => {
        if (props.confirm && !window.confirm(props.confirm)) {
          e.preventDefault();
          return;
        }
        onSubmit(e);
      }}
    >
      <input type="hidden" name="kind" value={props.kind} />
      {Object.entries(props.hidden ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {props.children}
      <Button type="submit" variant={props.variant} size={props.size} disabled={pending} aria-label={props.buttonLabel}>
        {props.submitLabel}
      </Button>
    </form>
  );
}
