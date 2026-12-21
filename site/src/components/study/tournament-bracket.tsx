"use client";

import { CheckIcon, MedalIcon, PlayIcon, RotateCcwIcon, ShuffleIcon, TrophyIcon, Undo2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  cleanNames,
  clearResult,
  createBracket,
  MAX_ENTRANTS,
  MIN_ENTRANTS,
  recordResult,
  resolveBracket,
  roundName,
  type Bracket,
  type BracketMatch,
  type Entrant,
  type ThirdPlace,
} from "@/domain/competition/bracket";
import type { Side } from "@/domain/competition/scoreboard";
import { mathRandom } from "@/domain/study/random";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";
import { useBracket } from "./bracket-storage";

const sideRow: Record<Side, string> = {
  aka: "border-l-red-600",
  ao: "border-l-blue-600",
};

export function TournamentBracket() {
  const [bracket, setBracket, ready] = useBracket();
  // A lista de participantes do placar serve de ponto de partida.
  const [placar] = useLocalStorage<{ roster?: string }>("karatepedia:placar", {});
  const [draft, setDraft] = useState<string | null>(null);
  const [draw, setDraw] = useState(true);
  const [thirdPlace, setThirdPlace] = useState<ThirdPlace>("two-bronzes");
  const [confirmReset, setConfirmReset] = useState(false);

  if (!ready) return null;

  if (!bracket) {
    const text = draft ?? placar.roster ?? "";
    const count = cleanNames(text.split("\n")).length;
    return (
      <section className="glass mx-auto max-w-2xl space-y-5 rounded-3xl p-6 sm:p-8" aria-label="Montar a chave">
        <div>
          <label htmlFor="atletas" className="font-serif text-lg font-semibold">
            Participantes
          </label>
          <p className="text-sm text-muted-foreground">Um nome por linha, de {MIN_ENTRANTS} a {MAX_ENTRANTS} atletas.</p>
        </div>
        <Textarea id="atletas" rows={8} value={text} onChange={(e) => setDraft(e.target.value)} placeholder={"Ana\nBruno\nCarla\nDiego"} />
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <fieldset className="space-y-2">
            <legend className="eyebrow mb-1">Posições</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="sorteio" checked={draw} onChange={() => setDraw(true)} className="accent-shu-500" />
              Sortear a chave
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="sorteio" checked={!draw} onChange={() => setDraw(false)} className="accent-shu-500" />
              Na ordem da lista (o 1º é o cabeça de chave)
            </label>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="eyebrow mb-1">Terceiro lugar</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="terceiro" checked={thirdPlace === "two-bronzes"} onChange={() => setThirdPlace("two-bronzes")} className="accent-shu-500" />
              Dois bronzes (os perdedores das semifinais)
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="terceiro" checked={thirdPlace === "match"} onChange={() => setThirdPlace("match")} className="accent-shu-500" />
              Luta pelo 3º lugar
            </label>
          </fieldset>
        </div>
        <Button
          size="lg"
          className="w-full"
          disabled={count < MIN_ENTRANTS || count > MAX_ENTRANTS}
          onClick={() => setBracket(() => createBracket(text.split("\n"), { draw, thirdPlace, random: mathRandom }))}
        >
          <ShuffleIcon />
          Montar a chave{count > 0 ? ` com ${count} atletas` : ""}
        </Button>
      </section>
    );
  }

  const resolved = resolveBracket(bracket);
  const name = (e: Entrant) => (typeof e === "number" ? bracket.names[e] : e === "bye" ? "—" : "a definir");
  const total = resolved.rounds.length;
  const update = (change: (b: Bracket) => Bracket | null) => setBracket((b) => (b ? (change(b) ?? b) : b));
  const { podium } = resolved;

  const card = (m: BracketMatch, label?: string) => (
    <li key={m.id} className={cn("glass rounded-xl p-2 text-sm", m.ready && "ring-1 ring-shu-500/50")}>
      {label && <p className="eyebrow mb-1 px-1">{label}</p>}
      {(["aka", "ao"] as const).map((side) => {
        const entrant = m[side];
        const won = m.winner === side;
        return (
          <div
            key={side}
            className={cn(
              "flex items-center justify-between gap-2 border-l-4 px-2 py-1.5",
              sideRow[side],
              won && "font-semibold",
              m.winner && !won && "text-muted-foreground line-through decoration-1",
              entrant === "bye" || entrant === "pending" ? "italic text-muted-foreground" : "",
            )}
          >
            <span className="truncate">{name(entrant)}</span>
            {won && !m.bye && <CheckIcon className="size-4 shrink-0 text-emerald-600" aria-label="venceu" />}
            {m.ready && (
              <button
                type="button"
                onClick={() => update((b) => recordResult(b, m.id, side))}
                className="shrink-0 rounded px-1.5 text-[0.65rem] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={`Marcar vitória de ${name(entrant)}`}
              >
                venceu
              </button>
            )}
          </div>
        );
      })}
      {m.bye && <p className="px-2 pt-1 text-[0.7rem] text-muted-foreground">Passa direto (bye)</p>}
      {m.result && (
        <div className="flex items-center justify-between gap-2 px-2 pt-1 text-[0.7rem] text-muted-foreground">
          <span className="truncate">{[m.result.score, m.result.reason].filter(Boolean).join(" · ")}</span>
          <button type="button" onClick={() => update((b) => clearResult(b, m.id))} aria-label="Desfazer o resultado" className="hover:text-foreground">
            <Undo2Icon className="size-3.5" />
          </button>
        </div>
      )}
      {m.ready && (
        <Link
          href={`/kumite/placar?luta=${m.id}`}
          className="mt-1.5 flex items-center justify-center gap-1.5 rounded-lg bg-shu-500 py-1.5 text-xs font-semibold text-white hover:bg-shu-600"
        >
          <PlayIcon className="size-3.5" />
          Lutar no placar
        </Link>
      )}
    </li>
  );

  return (
    <div className="space-y-8">
      {podium.gold !== null && (
        <section className="glass rounded-2xl p-5" aria-label="Pódio">
          <p className="eyebrow mb-3 flex items-center gap-2">
            <TrophyIcon className="size-4" /> {resolved.finished ? "Pódio" : "Pódio parcial"}
          </p>
          <ol className="grid gap-3 sm:grid-cols-3">
            <li className="rounded-xl bg-kin-500/15 p-3">
              <span className="text-xs font-bold text-kin-700 dark:text-kin-300">1º · Ouro</span>
              <p className="font-serif text-lg font-semibold">{bracket.names[podium.gold]}</p>
            </li>
            {podium.silver !== null && (
              <li className="rounded-xl bg-muted p-3">
                <span className="text-xs font-bold text-muted-foreground">2º · Prata</span>
                <p className="font-serif text-lg font-semibold">{bracket.names[podium.silver]}</p>
              </li>
            )}
            {podium.bronze.length > 0 && (
              <li className="rounded-xl bg-amber-700/10 p-3">
                <span className="text-xs font-bold text-amber-800 dark:text-amber-400">3º · Bronze</span>
                {podium.bronze.map((b) => (
                  <p key={b} className="font-serif text-lg font-semibold">
                    {bracket.names[b]}
                  </p>
                ))}
              </li>
            )}
          </ol>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {bracket.names.length} atletas · chave de {bracket.size} ·{" "}
          {bracket.thirdPlace === "match" ? "com luta pelo 3º lugar" : "dois bronzes"}. Toque em &ldquo;Lutar no placar&rdquo; ou marque
          quem venceu direto aqui.
        </p>
        {confirmReset ? (
          <span className="flex items-center gap-2 text-sm">
            Apagar esta chave?
            <Button size="sm" variant="destructive" onClick={() => (setBracket(() => null), setConfirmReset(false))}>
              Apagar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancelar
            </Button>
          </span>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
            <RotateCcwIcon />
            Nova chave
          </Button>
        )}
      </div>

      <div className="overflow-x-auto pb-4">
        <div className="grid min-w-max auto-cols-[15rem] grid-flow-col gap-4">
          {resolved.rounds.map((round, r) => (
            <section key={r} aria-label={roundName(r, total)}>
              <h2 className="mb-3 font-serif text-base font-semibold">{roundName(r, total)}</h2>
              <ol className="flex h-[calc(100%-2rem)] flex-col justify-around gap-3">
                {round.map((m) => card(m))}
                {r === total - 1 && resolved.thirdPlaceMatch && card(resolved.thirdPlaceMatch, "Disputa do 3º lugar")}
              </ol>
            </section>
          ))}
        </div>
      </div>
      {bracket.thirdPlace === "match" && !resolved.thirdPlaceMatch && total >= 2 && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <MedalIcon className="size-4" /> A luta pelo 3º lugar aparece quando as duas semifinais terminarem.
        </p>
      )}
    </div>
  );
}
