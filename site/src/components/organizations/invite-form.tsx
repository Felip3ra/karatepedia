"use client";

import { CheckIcon, CopyIcon, LinkIcon } from "lucide-react";
import { useState } from "react";
import { createInviteAction, type OrgFormState } from "@/app/organizacoes/actions";
import { Field, FormMessage, selectClassName } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormAction } from "@/lib/use-form-action";

export function InviteForm({ slug }: { slug: string }) {
  const { state, pending, onSubmit } = useFormAction<OrgFormState>(createInviteAction.bind(null, slug), {});
  const [copied, setCopied] = useState<string | null>(null);
  const link = state.link ? `${window.location.origin}${state.link}` : null;
  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3">
        <Field label="Validade" htmlFor="invite-days">
          <select id="invite-days" name="validDays" defaultValue="14" className={selectClassName}>
            {[7, 14, 30, 60].map((d) => (
              <option key={d} value={d}>{d} dias</option>
            ))}
          </select>
        </Field>
        <Button type="submit" disabled={pending}>
          <LinkIcon /> Gerar link
        </Button>
      </form>
      <FormMessage error={state.error} message={state.message} />
      {link && (
        <div className="flex flex-wrap gap-2">
          <Input readOnly value={link} aria-label="Link de convite" className="min-w-64 flex-1 font-mono text-xs" onFocus={(e) => e.target.select()} />
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setCopied(link);
            }}
          >
            {copied === link ? <CheckIcon /> : <CopyIcon />} {copied === link ? "Copiado" : "Copiar"}
          </Button>
        </div>
      )}
    </div>
  );
}
