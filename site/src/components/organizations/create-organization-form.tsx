"use client";

import { createOrganizationAction, type OrgFormState } from "@/app/organizacoes/actions";
import { Field, FormMessage } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormAction } from "@/lib/use-form-action";

export function CreateOrganizationForm() {
  const { state, pending, onSubmit } = useFormAction<OrgFormState>(createOrganizationAction, {});
  return (
    <form onSubmit={onSubmit} className="glass space-y-4 rounded-2xl p-6">
      <div>
        <h2 className="font-serif text-xl font-semibold">Nova organização</h2>
        <p className="text-sm text-muted-foreground">Só administradores criam. O responsável já precisa ter conta.</p>
      </div>
      <FormMessage error={state.error} />
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <Field label="Nome completo" htmlFor="org-name">
          <Input id="org-name" name="name" required maxLength={120} placeholder="Associação Brasileira de Karatê Shotokan" />
        </Field>
        <Field label="Sigla" htmlFor="org-acronym" hint="Vira o endereço.">
          <Input id="org-acronym" name="acronym" required maxLength={20} pattern="[A-Za-z0-9-]+" placeholder="ABKS" />
        </Field>
      </div>
      <Field label="Descrição (opcional)" htmlFor="org-description">
        <Input id="org-description" name="description" maxLength={500} />
      </Field>
      <Field label="E-mail do responsável (sensei)" htmlFor="org-email">
        <Input id="org-email" name="responsibleEmail" type="email" required />
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Criando…" : "Criar organização"}</Button>
    </form>
  );
}
