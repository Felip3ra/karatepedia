"use client";

import { useState } from "react";
import { Field } from "@/components/admin/form-field";
import { OrgForm } from "./org-form";

/** Importa o programa de faixas de um arquivo JSON ({ "ranks": [...] }). Só enquanto nenhum aluno tem faixa. */
export function ImportProgramForm({ slug }: { slug: string }) {
  const [json, setJson] = useState("");
  return (
    <OrgForm slug={slug} kind="importProgram" hidden={{ json }} submitLabel="Importar" variant="outline" className="flex flex-wrap items-end gap-3"
      confirm="Isto substitui o programa inteiro. Continuar?">
      <Field label="Arquivo JSON do programa" htmlFor="program-file">
        <input
          id="program-file"
          type="file"
          accept=".json,application/json"
          className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm"
          onChange={async (e) => setJson((await e.target.files?.[0]?.text()) ?? "")}
        />
      </Field>
    </OrgForm>
  );
}
