"use client";

import { ArrowRightIcon, CheckCircle2Icon, RotateCcwIcon, XCircleIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { generateQuiz, type QuizQuestion } from "@/domain/study/quiz";
import { mathRandom } from "@/domain/study/random";
import type { StudyCard, StudyDeck } from "@/domain/study/study-card";
import { Button } from "@/components/ui/button";
import { deckLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { DeckPicker } from "./deck-picker";

const LENGTHS = [5, 10, 20] as const;

interface Run {
  readonly questions: readonly QuizQuestion[];
  readonly answers: readonly number[];
}

/** Quiz de múltipla escolha montado no navegador a partir das cartas de estudo. */
export function QuizRunner({ cards }: { cards: readonly StudyCard[] }) {
  const [deck, setDeck] = useState<StudyDeck | null>(null);
  const [length, setLength] = useState<(typeof LENGTHS)[number]>(10);
  const [run, setRun] = useState<Run | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);

  const counts = useMemo(() => {
    const c: Partial<Record<StudyDeck, number>> = {};
    for (const card of cards) c[card.deck] = (c[card.deck] ?? 0) + 1;
    return c;
  }, [cards]);

  function start() {
    const pool = deck ? cards.filter((c) => c.deck === deck) : cards;
    setRun({ questions: generateQuiz(pool, length, mathRandom), answers: [] });
    setChosen(null);
  }

  function next() {
    if (!run || chosen === null) return;
    setRun({ ...run, answers: [...run.answers, chosen] });
    setChosen(null);
  }

  if (!run) {
    return (
      <div className="glass mx-auto max-w-3xl space-y-8 rounded-3xl p-6 sm:p-8">
        <div>
          <p className="eyebrow mb-3">Assunto</p>
          <DeckPicker value={deck} onChange={setDeck} counts={counts} allowAll />
        </div>
        <div>
          <p className="eyebrow mb-3">Perguntas</p>
          <div role="radiogroup" aria-label="Número de perguntas" className="flex gap-2">
            {LENGTHS.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={n === length}
                onClick={() => setLength(n)}
                className={cn(
                  "w-16 rounded-xl border py-2 text-sm font-medium tabular-nums",
                  n === length ? "border-shu-500 bg-shu-500 text-white" : "border-border hover:border-shu-500/60",
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <Button size="lg" onClick={start}>
          Começar o quiz <ArrowRightIcon />
        </Button>
      </div>
    );
  }

  const index = run.answers.length;
  if (index >= run.questions.length) {
    const score = run.questions.filter((q, i) => run.answers[i] === q.correctIndex).length;
    const ratio = run.questions.length ? score / run.questions.length : 0;
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="glass rounded-3xl p-10 text-center">
          <p className="kanji text-5xl text-shu-500" lang="ja">
            {ratio === 1 ? "優" : ratio >= 0.7 ? "良" : "練"}
          </p>
          <h2 className="mt-4 text-3xl font-bold">
            {score} de {run.questions.length}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {ratio === 1 ? "Perfeito." : ratio >= 0.7 ? "Muito bom. Revise os erros abaixo." : "Bom treino. Os flashcards ajudam a fixar."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" onClick={() => setRun(null)}>
              Mudar assunto
            </Button>
            <Button onClick={start}>
              <RotateCcwIcon /> Outro quiz
            </Button>
          </div>
        </div>
        <ol className="space-y-3">
          {run.questions.map((q, i) => {
            const right = run.answers[i] === q.correctIndex;
            return (
              <li key={i} className="glass flex gap-3 rounded-2xl p-4 text-sm">
                {right ? (
                  <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-label="Acertou" />
                ) : (
                  <XCircleIcon className="mt-0.5 size-5 shrink-0 text-shu-500" aria-label="Errou" />
                )}
                <div>
                  <p className="font-medium">
                    {q.prompt} {q.kanji && <span lang="ja">{q.kanji}</span>}
                  </p>
                  {!right && (
                    <p className="text-muted-foreground">
                      Sua resposta: {q.options[run.answers[i]]} · Certa: <strong className="text-foreground">{q.options[q.correctIndex]}</strong>
                    </p>
                  )}
                  <Link href={q.url} className="text-xs text-shu-600 hover:underline dark:text-shu-400">
                    Ler mais
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const q = run.questions[index];
  const answered = chosen !== null;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {deckLabel[q.deck].name} · {index + 1} de {run.questions.length}
        </span>
        <button type="button" onClick={() => setRun(null)} className="hover:text-foreground">
          Encerrar
        </button>
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-shu-500 transition-all" style={{ width: `${(index / run.questions.length) * 100}%` }} />
      </div>

      <div className="glass rounded-3xl p-6 text-center sm:p-8">
        {q.kanji && (
          <p className="kanji text-5xl text-shu-500" lang="ja">
            {q.kanji}
          </p>
        )}
        <h2 className="mt-4 text-2xl font-semibold">{q.prompt}</h2>
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {q.options.map((option, i) => {
          const isRight = i === q.correctIndex;
          const isChosen = i === chosen;
          return (
            <li key={option}>
              <button
                type="button"
                disabled={answered}
                onClick={() => setChosen(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
                  !answered && "border-border bg-background/60 hover:border-shu-500 hover:bg-shu-500/5",
                  answered && isRight && "border-emerald-500 bg-emerald-500/10",
                  answered && isChosen && !isRight && "border-shu-500 bg-shu-500/10",
                  answered && !isRight && !isChosen && "border-border opacity-50",
                )}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{option}</span>
                {answered && isRight && <CheckCircle2Icon className="size-5 text-emerald-600" aria-label="Resposta certa" />}
                {answered && isChosen && !isRight && <XCircleIcon className="size-5 text-shu-500" aria-label="Sua resposta" />}
              </button>
            </li>
          );
        })}
      </ul>

      {answered && (
        <div className="mt-6 animate-fade-up space-y-4" aria-live="polite">
          <p className="glass rounded-2xl p-4 text-sm leading-relaxed">
            <strong>{chosen === q.correctIndex ? "Certo! " : "Não foi dessa vez. "}</strong>
            {q.explanation}{" "}
            <Link href={q.url} className="text-shu-600 hover:underline dark:text-shu-400">
              Ler mais
            </Link>
          </p>
          <Button size="lg" className="w-full" onClick={next} autoFocus>
            {index + 1 === run.questions.length ? "Ver resultado" : "Próxima"} <ArrowRightIcon />
          </Button>
        </div>
      )}
    </div>
  );
}
