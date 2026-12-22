"use client";

import { Field } from "@/components/admin/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Rank } from "@/domain/organizations/organization";
import { OrgForm } from "./org-form";

/** Formulário de faixa (nova ou existente). Katas: slug do site (ex.: heian-shodan) ou nome, um por linha. */
export function RankEditor({ slug, rank }: { slug: string; rank?: Rank }) {
  const id = rank?.id ?? "nova";
  return (
    <OrgForm
      slug={slug}
      kind="saveRank"
      hidden={{ rankId: rank?.id ?? "" }}
      submitLabel={rank ? "Salvar faixa" : "Adicionar faixa"}
      resetOnSuccess={!rank}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_6rem_8rem]">
        <Field label="Nome" htmlFor={`r-name-${id}`}>
          <Input id={`r-name-${id}`} name="name" defaultValue={rank?.name} required placeholder="Faixa amarela" />
        </Field>
        <Field label="Graduação" htmlFor={`r-grade-${id}`}>
          <Input id={`r-grade-${id}`} name="grade" defaultValue={rank?.grade} required placeholder="8º kyū" />
        </Field>
        <Field label="Cor" htmlFor={`r-color-${id}`}>
          <Input id={`r-color-${id}`} name="beltColor" type="color" defaultValue={rank?.beltColor ?? "#facc15"} className="p-1" />
        </Field>
        <Field label="Tempo mín. (meses)" htmlFor={`r-months-${id}`}>
          <Input id={`r-months-${id}`} name="minMonths" type="number" min={1} max={240} defaultValue={rank?.minMonths ?? ""} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Kihon" htmlFor={`r-kihon-${id}`} hint="Um por linha.">
          <Textarea id={`r-kihon-${id}`} name="kihon" rows={4} defaultValue={rank?.kihon.join("\n")} />
        </Field>
        <Field label="Katas" htmlFor={`r-katas-${id}`} hint="Slug do site (heian-shodan) vira link.">
          <Textarea id={`r-katas-${id}`} name="katas" rows={4} defaultValue={rank?.katas.join("\n")} />
        </Field>
        <Field label="Teoria" htmlFor={`r-theory-${id}`} hint="Uma pergunta ou tema por linha.">
          <Textarea id={`r-theory-${id}`} name="theory" rows={4} defaultValue={rank?.theory.join("\n")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Kumite" htmlFor={`r-kumite-${id}`}>
          <Textarea id={`r-kumite-${id}`} name="kumite" rows={2} defaultValue={rank?.kumite ?? ""} />
        </Field>
        <Field label="Ênfase" htmlFor={`r-emphasis-${id}`}>
          <Textarea id={`r-emphasis-${id}`} name="emphasis" rows={2} defaultValue={rank?.emphasis ?? ""} />
        </Field>
        <Field label="Requisitos" htmlFor={`r-req-${id}`}>
          <Textarea id={`r-req-${id}`} name="requirements" rows={2} defaultValue={rank?.requirements ?? ""} />
        </Field>
      </div>
    </OrgForm>
  );
}
