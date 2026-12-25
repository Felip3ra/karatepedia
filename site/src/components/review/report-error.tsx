"use client";

import { FlagIcon } from "lucide-react";
import { useState } from "react";
import type { FormState } from "@/app/conta/actions";
import { reportErrorAction } from "@/app/revisores/actions";
import { Field, FormMessage } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MAX_REPORT_LENGTH, MAX_REPORTER_NAME_LENGTH, MIN_REPORT_LENGTH, type ReportableType } from "@/domain/editorial/error-report";
import { useFormAction } from "@/lib/use-form-action";

interface ReportTarget {
  readonly type: ReportableType;
  readonly slug: string;
  readonly movement?: number;
  /** O que a pessoa está apontando, para o título: "Heian Shodan, movimento 3". */
  readonly label: string;
}

/** Botão "Achei um erro". `compact` mostra só a bandeira, para caber em cada movimento da lista. */
export function ReportError({ compact = false, ...target }: ReportTarget & { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Achei um erro: ${target.label}`}
          title="Achei um erro"
          className="-m-1.5 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-shu-600 dark:hover:text-shu-400"
        >
          <FlagIcon className="size-3.5" aria-hidden />
        </button>
      ) : (
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>
          <FlagIcon /> Achei um erro
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <ReportForm {...target} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function ReportForm({ type, slug, movement, label, onClose }: ReportTarget & { onClose: () => void }) {
  const { state, pending, onSubmit } = useFormAction<FormState>(reportErrorAction.bind(null, type, slug, movement ?? null), {});
  if (state.message)
    return (
      <>
        <DialogHeader>
          <DialogTitle>Aviso enviado</DialogTitle>
          <DialogDescription>{state.message}</DialogDescription>
        </DialogHeader>
        <Button type="button" onClick={onClose}>Fechar</Button>
      </>
    );
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Achei um erro</DialogTitle>
        <DialogDescription>{label}</DialogDescription>
      </DialogHeader>
      <FormMessage error={state.error} />
      <Field label="O que está errado?" htmlFor="report-text" hint="Se puder, diga como é o certo e em qual livro, vídeo ou site conferir.">
        <Textarea id="report-text" name="text" rows={5} required minLength={MIN_REPORT_LENGTH} maxLength={MAX_REPORT_LENGTH} />
      </Field>
      <Field label="Seu nome (opcional)" htmlFor="report-name" hint="Só a equipe do site vê. Se você entrou na sua conta, vale o nome dela.">
        <Input id="report-name" name="name" maxLength={MAX_REPORTER_NAME_LENGTH} autoComplete="name" />
      </Field>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Enviando…" : "Enviar aviso"}
      </Button>
    </form>
  );
}
