"use client";

import { useFormAction } from "@/lib/use-form-action";
import { CheckIcon, SendIcon, Undo2Icon } from "lucide-react";
import { reviewAction } from "@/app/admin/actions";
import type { FormState } from "@/app/conta/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ContentType } from "@/domain/editorial/editorial";
import type { ReviewStatus } from "@/domain/shared/review-status";
import { Field, FormMessage } from "./form-field";

export function ReviewDecisionForm({
  type,
  id,
  status,
  canReview,
}: {
  type: ContentType;
  id: string;
  status: ReviewStatus;
  canReview: boolean;
}) {
  const { state, pending, onSubmit } = useFormAction<FormState>(reviewAction.bind(null, type, id), {});
  return (
    <form onSubmit={onSubmit} className="glass space-y-4 rounded-2xl p-5">
      <h2 className="font-serif text-lg font-semibold">Decisão</h2>
      <FormMessage error={state.error} message={state.message} />
      <Field
        label="Comentário"
        htmlFor="comment"
        hint="Obrigatório para devolver: diga o que corrigir e em qual fonte conferir."
      >
        <Textarea id="comment" name="comment" rows={3} maxLength={1000} />
      </Field>
      <div className="flex flex-wrap gap-2">
        {canReview && status === "pendingReview" && (
          <Button type="submit" name="decision" value="approve" disabled={pending}>
            <CheckIcon /> Aprovar
          </Button>
        )}
        {canReview && status !== "draft" && (
          <Button type="submit" name="decision" value="requestChanges" variant="outline" disabled={pending}>
            <Undo2Icon /> Devolver para correção
          </Button>
        )}
        {status !== "pendingReview" && (
          <Button type="submit" name="decision" value="submit" variant="secondary" disabled={pending}>
            <SendIcon /> Enviar para revisão
          </Button>
        )}
      </div>
      {!canReview && (
        <p className="text-xs text-muted-foreground">Aprovar e devolver ficam com os revisores (faixas pretas).</p>
      )}
    </form>
  );
}
