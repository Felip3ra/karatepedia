"use client";

import { ArrowRightIcon, CheckIcon, RotateCcwIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { answer, boxCounts, dueCards, isoDate, MAX_BOX, type ProgressMap } from "@/domain/study/leitner";
import type { StudyCard, StudyDeck } from "@/domain/study/study-card";
import { Button } from "@/components/ui/button";
import { deckLabel } from "@/lib/labels";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";
import { SpeakButton } from "@/components/content/speak-button";
import { DeckPicker } from "./deck-picker";

const SESSION_SIZE = 20;

interface Session {
  readonly cards: readonly StudyCard[];
  readonly index: number;
  readonly right: number;
}

/** Flashcards com repetição espaçada (Leitner). O progresso fica no navegador. */
export function FlashcardTrainer({ cards }: { cards: readonly StudyCard[] }) {
  const [deck, setDeck] = useState<StudyDeck>("glossary");
  const [progress, setProgress, ready] = useLocalStorage<ProgressMap>("kp.flashcards", {});
  const [session, setSession] = useState<Session | null>(null);
  const [flipped, setFlipped] = useState(false);
  const today = isoDate(new Date());

  const counts = useMemo(() => {
    const c: Partial<Record<StudyDeck, number>> = {};
    for (const card of cards) c[card.deck] = (c[card.deck] ?? 0) + 1;
    return c;
  }, [cards]);
  const deckCards = useMemo(() => cards.filter((c) => c.deck === deck), [cards, deck]);
  const boxes = boxCounts(deckCards, progress);
  const due = dueCards(deckCards, progress, today, SESSION_SIZE);

  const current = session && session.index < session.cards.length ? session.cards[session.index] : null;

  function start() {
    setSession({ cards: due, index: 0, right: 0 });
    setFlipped(false);
  }

  function grade(correct: boolean) {
    if (!session || !current) return;
    setProgress((p) => ({ ...p, [current.id]: answer(p[current.id], correct, today) }));
    setSession({ ...session, index: session.index + 1, right: session.right + (correct ? 1 : 0) });
    setFlipped(false);
  }

  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [data-speak]")) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && (e.key === "1" || e.key === "ArrowLeft")) grade(false);
      else if (flipped && (e.key === "2" || e.key === "ArrowRight")) grade(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (session && current) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {deckLabel[current.deck].name} · {session.index + 1} de {session.cards.length}
          </span>
          <SpeakButton romaji={current.term} className="ml-auto mr-3" />
          <button type="button" onClick={() => setSession(null)} className="hover:text-foreground">
            Encerrar
          </button>
        </div>
        <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-shu-500 transition-all" style={{ width: `${(session.index / session.cards.length) * 100}%` }} />
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label={flipped ? "Mostrar a frente" : "Virar a carta"}
          className="group block w-full [perspective:1200px]"
        >
          <div
            className={cn(
              "relative h-80 w-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none",
              flipped && "[transform:rotateY(180deg)]",
            )}
          >
            <div className="glass absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-8 [backface-visibility:hidden]">
              <span className="kanji text-6xl text-shu-500" lang="ja">
                {current.kanji}
              </span>
              <span className="mt-4 font-serif text-3xl font-semibold">{current.term}</span>
              <span className="mt-8 text-xs text-muted-foreground">Toque ou aperte espaço para virar</span>
            </div>
            <div className="glass absolute inset-0 flex flex-col items-center justify-center overflow-y-auto rounded-3xl p-8 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <span className="text-sm text-muted-foreground">
                {current.term} · <span lang="ja">{current.kanji}</span>
              </span>
              <span className="mt-3 font-serif text-3xl font-semibold">{current.meaning}</span>
              <span className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">{current.detail}</span>
            </div>
          </div>
        </button>

        <div className={cn("mt-6 grid grid-cols-2 gap-3 transition-opacity", !flipped && "pointer-events-none opacity-0")} aria-hidden={!flipped}>
          <Button variant="outline" size="lg" onClick={() => grade(false)} tabIndex={flipped ? 0 : -1}>
            <XIcon /> Errei <kbd className="ml-1 text-xs text-muted-foreground">1</kbd>
          </Button>
          <Button size="lg" onClick={() => grade(true)} tabIndex={flipped ? 0 : -1}>
            <CheckIcon /> Acertei <kbd className="ml-1 text-xs opacity-70">2</kbd>
          </Button>
        </div>
        {flipped && (
          <p className="mt-4 text-center text-sm">
            <Link href={current.url} className="text-shu-600 hover:underline dark:text-shu-400">
              Ler mais sobre {current.term}
            </Link>
          </p>
        )}
      </div>
    );
  }

  if (session) {
    return (
      <div className="glass mx-auto max-w-xl rounded-3xl p-10 text-center">
        <p className="kanji text-5xl text-shu-500" lang="ja">
          済
        </p>
        <h2 className="mt-4 text-2xl font-bold">
          Sessão concluída: {session.right} de {session.cards.length}
        </h2>
        <p className="mt-2 text-muted-foreground">As cartas que você errou voltam hoje; as que acertou, mais adiante.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" onClick={() => setSession(null)}>
            Voltar aos baralhos
          </Button>
          {due.length > 0 && (
            <Button onClick={start}>
              <RotateCcwIcon /> Mais {due.length}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <DeckPicker value={deck} onChange={(d) => d && setDeck(d)} counts={counts} />

      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{deckLabel[deck].kanji} · Baralho</p>
            <h2 className="mt-1 font-serif text-3xl font-semibold">{deckLabel[deck].name}</h2>
            <p className="mt-1 text-muted-foreground">
              {ready ? (
                due.length > 0 ? (
                  <>
                    <strong className="text-foreground">{due.length}</strong> {due.length === 1 ? "carta" : "cartas"} para hoje
                    {due.length === SESSION_SIZE && " (sessão de 20)"}
                  </>
                ) : (
                  "Nada para revisar hoje neste baralho. Volte amanhã ou escolha outro."
                )
              ) : (
                "Lendo seu progresso…"
              )}
            </p>
          </div>
          <Button size="lg" onClick={start} disabled={!ready || due.length === 0}>
            Começar <ArrowRightIcon />
          </Button>
        </div>

        <div className="mt-8">
          <p className="mb-2 text-xs text-muted-foreground">Cartas por caixa (quanto mais à direita, mais você domina)</p>
          <div className="grid grid-cols-6 gap-2">
            {boxes.map((n, box) => (
              <div key={box} className="text-center">
                <div className="flex h-20 items-end overflow-hidden rounded-lg bg-muted">
                  <div
                    className={cn("w-full transition-all", box === 0 ? "bg-sumi-400/40" : "bg-shu-500")}
                    style={{ height: `${deckCards.length ? (n / deckCards.length) * 100 : 0}%`, opacity: box === 0 ? 1 : 0.35 + (box / MAX_BOX) * 0.65 }}
                  />
                </div>
                <p className="mt-1 text-xs tabular-nums">{n}</p>
                <p className="text-[0.65rem] text-muted-foreground">{box === 0 ? "novas" : `caixa ${box}`}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Repetição espaçada pelo sistema de Leitner: acertou, a carta sobe de caixa e volta em 1, 3, 7 e depois 14 dias; errou, volta para
        a primeira caixa. O progresso fica salvo só neste navegador.
      </p>
    </div>
  );
}
