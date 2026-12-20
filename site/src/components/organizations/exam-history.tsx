import { CheckCircle2Icon, XCircleIcon } from "lucide-react";
import type { Exam, Rank } from "@/domain/organizations/organization";
import { toImprove } from "@/domain/organizations/organization";
import { examScoreClass, examScoreLabel, examSectionLabel, formatDay } from "@/lib/labels";

/** Exames do aluno, do mais recente ao mais antigo, com a ficha e o que treinar. */
export function ExamHistory({
  exams,
  ranks,
  actions,
}: {
  exams: readonly Exam[];
  ranks: readonly Rank[];
  actions?: (exam: Exam) => React.ReactNode;
}) {
  if (exams.length === 0) return <p className="text-sm text-muted-foreground">Nenhum exame registrado.</p>;
  return (
    <ol className="space-y-3">
      {exams.map((exam) => {
        const rank = ranks.find((r) => r.id === exam.rankId);
        const improve = toImprove(exam);
        return (
          <li key={exam.id} className="rounded-xl bg-muted/50 p-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              {exam.passed ? (
                <CheckCircle2Icon className="size-4 text-emerald-600" aria-label="Aprovado" />
              ) : (
                <XCircleIcon className="size-4 text-shu-600" aria-label="Não aprovado" />
              )}
              <span className="font-medium">{rank ? `${rank.name} (${rank.grade})` : "Faixa removida"}</span>
              <span className="text-muted-foreground">
                {formatDay(exam.date)} · {exam.passed ? "aprovado" : "não aprovado"} · por {exam.recordedBy}
              </span>
              {actions && <div className="ml-auto flex gap-1.5">{actions(exam)}</div>}
            </div>
            {exam.notes && <p className="mt-2 whitespace-pre-line">{exam.notes}</p>}
            {exam.items.length > 0 && (
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-muted-foreground">
                  Ficha ({exam.items.length} itens{improve.length ? `, ${improve.length} para melhorar` : ""})
                </summary>
                <ul className="mt-2 space-y-1">
                  {exam.items.map((i, n) => (
                    <li key={n} className="flex flex-wrap gap-x-2">
                      <span className="text-xs text-muted-foreground">{examSectionLabel[i.section]}</span>
                      <span>{i.item}</span>
                      <span className={`font-medium ${examScoreClass[i.score]}`}>{examScoreLabel[i.score]}</span>
                      {i.comment && <span className="text-muted-foreground">· {i.comment}</span>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        );
      })}
    </ol>
  );
}
