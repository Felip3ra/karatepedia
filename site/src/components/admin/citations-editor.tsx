"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import type { SourceOption } from "@/application/use-cases/editing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Citation } from "@/domain/shared/values";
import { selectClassName } from "./form-field";

let nextKey = 0;
const withKey = (c: Citation) => ({ ...c, key: nextKey++ });

/** Linhas de fonte + trecho (página, capítulo, artigo). Todo conteúdo precisa de pelo menos uma. */
export function CitationsEditor({ initial, sources }: { initial: readonly Citation[]; sources: readonly SourceOption[] }) {
  const [rows, setRows] = useState(() => (initial.length ? initial : [{ sourceId: "", locator: null }]).map(withKey));
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">Fontes</legend>
      <p className="text-xs text-muted-foreground">
        Escreva com palavras próprias e cite de onde veio. Livros são só citados; nunca copie trechos.
      </p>
      {rows.map((row, i) => (
        <div key={row.key} className="grid gap-2 sm:grid-cols-[1fr_12rem_auto]">
          <select
            name="citation.sourceId"
            defaultValue={row.sourceId}
            aria-label={`Fonte ${i + 1}`}
            className={selectClassName}
          >
            <option value="">Escolha a fonte…</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <Input
            name="citation.locator"
            defaultValue={row.locator ?? ""}
            placeholder="Trecho (ex.: p. 42)"
            aria-label={`Trecho da fonte ${i + 1}`}
            maxLength={120}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remover fonte ${i + 1}`}
            disabled={rows.length === 1}
            onClick={() => setRows((r) => r.filter((x) => x.key !== row.key))}
          >
            <Trash2Icon />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => setRows((r) => [...r, withKey({ sourceId: "", locator: null })])}>
        <PlusIcon /> Adicionar fonte
      </Button>
    </fieldset>
  );
}
