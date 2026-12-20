"use client";

import { useFormAction } from "@/lib/use-form-action";
import { createSourceAction } from "@/app/admin/actions";
import type { FormState } from "@/app/conta/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SOURCE_KINDS, SOURCE_RELIABILITIES } from "@/domain/sources/source";
import { reliabilityLabel, sourceKindLabel } from "@/lib/labels";
import { Field, FormMessage, selectClassName } from "./form-field";

export function SourceForm() {
  const { state, pending, onSubmit } = useFormAction<FormState>(createSourceAction, {});
  return (
    <form onSubmit={onSubmit} key={state.message} className="glass max-w-2xl space-y-5 rounded-2xl p-6">
      <FormMessage error={state.error} message={state.message} />
      <Field label="Título" htmlFor="title">
        <Input id="title" name="title" required maxLength={300} />
      </Field>
      <Field label="Autor ou instituição" htmlFor="author">
        <Input id="author" name="author" required maxLength={300} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tipo" htmlFor="kind">
          <select id="kind" name="kind" className={selectClassName} defaultValue="book">
            {SOURCE_KINDS.map((k) => (
              <option key={k} value={k}>{sourceKindLabel[k]}</option>
            ))}
          </select>
        </Field>
        <Field label="Confiabilidade" htmlFor="reliability">
          <select id="reliability" name="reliability" className={selectClassName} defaultValue="technicalReference">
            {SOURCE_RELIABILITIES.map((r) => (
              <option key={r} value={r}>{reliabilityLabel[r]}</option>
            ))}
          </select>
        </Field>
        <Field label="Ano" htmlFor="year">
          <Input id="year" name="year" type="number" min={1000} max={2100} />
        </Field>
        <Field label="Editora" htmlFor="publisher">
          <Input id="publisher" name="publisher" maxLength={200} />
        </Field>
      </div>
      <Field label="Link" htmlFor="url" hint="Página oficial, documento ou vídeo (https://).">
        <Input id="url" name="url" type="url" maxLength={500} />
      </Field>
      <Field label="Notas" htmlFor="notes" hint="O que a fonte cobre e por que é confiável.">
        <Textarea id="notes" name="notes" rows={3} maxLength={1000} />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Salvando…" : "Cadastrar fonte"}</Button>
    </form>
  );
}
