"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Field, selectClassName } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  EXAM_SCORES,
  EXAM_SECTIONS,
  suggestedResult,
  type Exam,
  type ExamScore,
  type ExamSection,
  type SheetLine,
} from "@/domain/organizations/organization";
import { examScoreLabel, examSectionLabel } from "@/lib/labels";
import { OrgForm } from "./org-form";

interface Row {
  readonly key: number;
  readonly section: ExamSection;
  readonly item: string;
  readonly hint: string | null;
  readonly score: ExamScore | "";
  readonly comment: string;
}

let next = 0;
const fromSheet = (lines: readonly SheetLine[]): Row[] => lines.map((l) => ({ key: next++, ...l, score: "", comment: "" }));

interface Props {
  readonly slug: string;
  readonly memberId: string;
  readonly ranks: readonly { id: string; label: string }[];
  readonly sheets: Readonly<Record<string, readonly SheetLine[]>>;
  readonly exam: Exam | null;
  readonly defaultRankId: string;
  readonly today: string;
}

/** Ficha de avaliação: cada item do programa da faixa recebe um conceito; o resultado sugerido é só uma sugestão. */
export function ExamForm({ slug, memberId, ranks, sheets, exam, defaultRankId, today }: Props) {
  const [rankId, setRankId] = useState(exam?.rankId ?? defaultRankId);
  const [rows, setRows] = useState<Row[]>(() =>
    exam
      ? exam.items.map((i) => ({ key: next++, ...i, hint: null, comment: i.comment ?? "" }))
      : fromSheet(sheets[defaultRankId] ?? []),
  );
  const [passed, setPassed] = useState<boolean | null>(exam?.passed ?? null);
  const scores = rows.map((r) => r.score).filter((s): s is ExamScore => s !== "");
  const suggestion = suggestedResult(scores);
  const update = (key: number, change: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...change } : r)));

  return (
    <OrgForm
      slug={slug}
      kind="saveExam"
      hidden={{ memberId, examId: exam?.id ?? "", redirectTo: `/organizacoes/${slug}?aba=alunos` }}
      submitLabel={exam ? "Salvar correção" : "Registrar exame"}
      className="space-y-6"
    >
      <div className="glass grid gap-4 rounded-2xl p-6 sm:grid-cols-[1fr_11rem]">
        <Field label="Faixa do exame" htmlFor="exam-rank">
          <select
            id="exam-rank"
            name="rankId"
            value={rankId}
            className={selectClassName}
            onChange={(e) => {
              setRankId(e.target.value);
              if (!exam) setRows(fromSheet(sheets[e.target.value] ?? []));
            }}
          >
            {ranks.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Data" htmlFor="exam-date">
          <Input id="exam-date" name="date" type="date" defaultValue={exam?.date ?? today} max={today} required />
        </Field>
      </div>

      <section className="glass space-y-3 rounded-2xl p-6">
        <h2 className="font-serif text-xl font-semibold">Ficha</h2>
        <p className="text-sm text-muted-foreground">Itens sem conceito não entram na ficha. Comentários ajudam o aluno a saber o que treinar.</p>
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.key} className="grid items-start gap-2 rounded-xl bg-muted/40 p-3 sm:grid-cols-[7rem_1fr_9rem_1fr_auto]">
              <select name="item.section" value={row.section} aria-label="Parte" className={selectClassName}
                onChange={(e) => update(row.key, { section: e.target.value as ExamSection })}>
                {EXAM_SECTIONS.map((s) => (
                  <option key={s} value={s}>{examSectionLabel[s]}</option>
                ))}
              </select>
              <div>
                <Input name="item.name" value={row.item} aria-label="Item avaliado" maxLength={200} onChange={(e) => update(row.key, { item: e.target.value })} />
                {row.hint && <p className="mt-1 text-xs text-muted-foreground">{row.hint}</p>}
              </div>
              <select name="item.score" value={row.score} aria-label={`Conceito: ${row.item}`} className={selectClassName}
                onChange={(e) => update(row.key, { score: e.target.value as ExamScore | "" })}>
                <option value="">—</option>
                {EXAM_SCORES.map((s) => (
                  <option key={s} value={s}>{examScoreLabel[s]}</option>
                ))}
              </select>
              <Input name="item.comment" value={row.comment} placeholder="Comentário" aria-label={`Comentário: ${row.item}`} maxLength={300}
                onChange={(e) => update(row.key, { comment: e.target.value })} />
              <Button type="button" variant="ghost" size="icon" aria-label={`Remover ${row.item || "item"}`}
                onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))}>
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
        <Button type="button" variant="outline" size="sm"
          onClick={() => setRows((rs) => [...rs, { key: next++, section: "kihon", item: "", hint: null, score: "", comment: "" }])}>
          <PlusIcon /> Adicionar item
        </Button>
      </section>

      <section className="glass space-y-4 rounded-2xl p-6">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="passed" checked={passed ?? suggestion ?? false} onChange={(e) => setPassed(e.target.checked)}
            className="size-4 accent-shu-500" />
          Aprovado
        </label>
        {suggestion !== null && (
          <p className="text-xs text-muted-foreground">
            A ficha sugere: {suggestion ? "aprovado (nenhum item insuficiente)" : "não aprovado (há item insuficiente)"}. A decisão é do sensei.
          </p>
        )}
        <Field label="Observações" htmlFor="exam-notes">
          <Textarea id="exam-notes" name="notes" rows={3} defaultValue={exam?.notes ?? ""} maxLength={1000} />
        </Field>
      </section>
    </OrgForm>
  );
}
