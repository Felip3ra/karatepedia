"use client";

import { LinkIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { createReviewerInviteAction } from "@/app/admin/actions";
import { LinkPreview, ShareLink } from "@/components/review/share-link";
import { Button } from "@/components/ui/button";
import { FormMessage } from "./form-field";

/** Gera o link que torna alguém revisor. O link aparece uma vez só. */
export function ReviewerInvite() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ error?: string; link?: string }>({});
  return (
    <section aria-labelledby="convidar" className="glass space-y-4 rounded-2xl p-5">
      <div>
        <h2 id="convidar" className="font-serif text-lg font-semibold">Convidar um sensei para revisar</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Quem abrir o link e criar uma conta vira revisor e pode aprovar conteúdo. O link serve para uma pessoa e vale 14 dias: mande só para quem
          você conhece.
        </p>
      </div>
      <FormMessage error={result.error} />
      {result.link && (
        <div className="space-y-3">
          <LinkPreview path={result.link} />
          <ShareLink
            key={result.link}
            path={result.link}
            text="Sensei, este é o seu convite para revisar as katas e técnicas do Karatepedia:"
            label="Mandar convite"
          />
        </div>
      )}
      <Button
        type="button"
        variant={result.link ? "ghost" : "default"}
        disabled={pending}
        onClick={() => start(async () => setResult(await createReviewerInviteAction()))}
      >
        <LinkIcon /> {result.link ? "Gerar outro link" : "Gerar link"}
      </Button>
    </section>
  );
}
