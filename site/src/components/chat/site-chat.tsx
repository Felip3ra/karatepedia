"use client";

import { ArrowUpIcon, BookOpenIcon, RotateCcwIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { ChatAnswer, ChatSource } from "@/application/use-cases/chat";
import { MAX_QUESTION_LENGTH, QUESTIONS_PER_VISIT, type ChatTurn } from "@/domain/chat/site-chat";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Message {
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly sources?: readonly ChatSource[];
  readonly fromModel?: boolean;
  readonly error?: boolean;
}

const SUGGESTIONS = [
  "Quantos movimentos tem a Heian Shodan?",
  "Qual a diferença entre o kumite da WKF e o da JKA?",
  "Quem foi o professor de Funakoshi?",
  "O que é kime?",
  "Como se faz o kōkutsu-dachi?",
  "O que o exame de 6º kyū pede?",
];

const kindLabel: Record<ChatSource["kind"], string> = {
  kata: "Kata",
  technique: "Técnica",
  style: "Estilo",
  master: "Mestre",
  glossary: "Glossário",
  kihon: "Kihon",
  kumite: "Kumite",
  history: "História",
  competition: "Regras",
  philosophy: "Filosofia",
};

/** Chat que responde só com o conteúdo do site, citando os trechos usados. */
export function SiteChat() {
  const [messages, setMessages] = useState<readonly Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [asked, setAsked] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const left = QUESTIONS_PER_VISIT - asked;

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || loading || left <= 0) return;
    const history: ChatTurn[] = messages.filter((m) => !m.error).map((m) => ({ role: m.role, text: m.text }));
    setMessages((m) => [...m, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);
    setAsked((n) => n + 1);
    try {
      const response = await fetch("/api/pergunte", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: q, history }),
      });
      const data = (await response.json()) as ChatAnswer | { error: string };
      if ("error" in data) throw new Error(data.error);
      setMessages((m) => [...m, { role: "assistant", text: data.text, sources: data.sources, fromModel: data.fromModel }]);
    } catch (error) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: error instanceof Error && error.message ? error.message : "Não consegui responder agora. Tente de novo.", error: true },
      ]);
    } finally {
      setLoading(false);
      input.current?.focus();
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(question);
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      {messages.length === 0 ? (
        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="kanji grid size-12 place-items-center rounded-2xl bg-shu-500 text-2xl text-white" lang="ja">
              質
            </span>
            <div>
              <p className="font-semibold">Pergunte sobre o que está no site</p>
              <p className="text-sm text-muted-foreground">Katas, técnicas, mestres, regras, graduação, termos em japonês…</p>
            </div>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s}>
                <button type="button" onClick={() => void ask(s)} className="rounded-xl border border-border bg-background/60 px-3 py-1.5 text-left text-sm hover:border-shu-500">
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol className="space-y-5" aria-live="polite">
          {messages.map((m, i) => (
            <li key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "user" ? (
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-shu-500 px-4 py-2.5 text-white">{m.text}</p>
              ) : (
                <div className={cn("glass max-w-[95%] rounded-2xl rounded-bl-md p-5", m.error && "border-amber-500/40")}>
                  <div className="space-y-3 leading-relaxed">{renderAnswer(m.text, m.sources ?? [])}</div>
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-4 border-t border-border/60 pt-3">
                      <p className="eyebrow mb-2 flex items-center gap-1.5">
                        <BookOpenIcon className="size-3.5" /> Trechos do site
                      </p>
                      <ol className="space-y-1 text-sm">
                        {m.sources.map((s) => (
                          <li key={s.number}>
                            <Link href={s.url} className="group inline-flex items-baseline gap-2 hover:text-shu-600 dark:hover:text-shu-400">
                              <span className="font-mono text-xs text-shu-600 dark:text-shu-400">[{s.number}]</span>
                              <span className="group-hover:underline">{s.title}</span>
                              <span className="text-xs text-muted-foreground">{kindLabel[s.kind]}</span>
                            </Link>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                  {m.fromModel && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <SparklesIcon className="size-3" /> Resposta gerada por IA a partir dos trechos. Confira nas páginas.
                    </p>
                  )}
                </div>
              )}
            </li>
          ))}
          {loading && (
            <li className="flex justify-start" role="status">
              <span className="glass flex items-center gap-1.5 rounded-2xl rounded-bl-md px-5 py-4">
                <span className="sr-only">Procurando no site…</span>
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-2 animate-bounce rounded-full bg-shu-500" style={{ animationDelay: `${d * 150}ms` }} />
                ))}
              </span>
            </li>
          )}
        </ol>
      )}
      <div ref={end} />

      <form onSubmit={submit} className="glass sticky bottom-4 rounded-2xl p-2 shadow-lg">
        <div className="flex items-end gap-2">
          <label htmlFor="pergunta" className="sr-only">
            Sua pergunta
          </label>
          <textarea
            id="pergunta"
            ref={input}
            rows={1}
            value={question}
            maxLength={MAX_QUESTION_LENGTH}
            disabled={left <= 0}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void ask(question);
              }
            }}
            placeholder={left > 0 ? "Pergunte sobre katas, técnicas, regras…" : "Limite de perguntas desta visita atingido."}
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 outline-none [field-sizing:content] placeholder:text-muted-foreground"
          />
          <Button type="submit" size="icon" disabled={!question.trim() || loading || left <= 0} aria-label="Enviar pergunta" className="size-10 rounded-xl">
            <ArrowUpIcon />
          </Button>
        </div>
        <div className="flex items-center justify-between px-3 pb-1 pt-1 text-xs text-muted-foreground">
          <span>
            {left} de {QUESTIONS_PER_VISIT} perguntas nesta visita
          </span>
          {messages.length > 0 && (
            <button type="button" onClick={() => setMessages([])} className="inline-flex items-center gap-1 hover:text-foreground">
              <RotateCcwIcon className="size-3" /> Nova conversa
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/** Parágrafos com as citações [n] viradas em links para o trecho. */
function renderAnswer(text: string, sources: readonly ChatSource[]): ReactNode {
  const byNumber = new Map(sources.map((s) => [s.number, s]));
  return text.split(/\n{2,}/).map((paragraph, p) => (
    <p key={p} className="whitespace-pre-line">
      {paragraph.split(/(\[\d+\])/g).map((part, i) => {
        const source = /^\[(\d+)\]$/.exec(part) && byNumber.get(Number(part.slice(1, -1)));
        return source ? (
          <Link
            key={i}
            href={source.url}
            title={source.title}
            className="mx-0.5 inline-block rounded bg-shu-500/10 px-1 font-mono text-xs text-shu-700 no-underline hover:bg-shu-500/20 dark:text-shu-300"
          >
            {part}
          </Link>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
    </p>
  ));
}
