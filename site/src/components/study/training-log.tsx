"use client";

import { DownloadIcon, PlusIcon, Trash2Icon, UploadIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState, type FormEvent } from "react";
import type { RouletteKata } from "@/application/use-cases/study";
import { isoDate } from "@/domain/study/leitner";
import { TRAINING_FOCUSES, trainingStats, type TrainingEntry, type TrainingFocus } from "@/domain/study/training-diary";
import { Button } from "@/components/ui/button";
import { trainingFocusLabel } from "@/lib/labels";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "kp.diary";
const INTENSITY = ["Leve", "Moderado", "Puxado", "Forte", "Muito forte"];

const chip = (on: boolean) =>
  cn("rounded-xl border px-3 py-1.5 text-sm transition-colors", on ? "border-shu-500 bg-shu-500 text-white" : "border-border hover:border-shu-500/60");

/** Diário de treino, salvo só no navegador. Alimenta a roleta "pelo diário". */
export function TrainingLog({ katas }: { katas: readonly RouletteKata[] }) {
  const [entries, setEntries, ready] = useLocalStorage<TrainingEntry[]>(STORAGE_KEY, []);
  const today = isoDate(new Date());
  const [date, setDate] = useState(today);
  const [minutes, setMinutes] = useState(60);
  const [focus, setFocus] = useState<readonly TrainingFocus[]>(["kihon", "kata"]);
  const [chosenKatas, setChosenKatas] = useState<readonly string[]>([]);
  const [intensity, setIntensity] = useState(3);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => trainingStats(entries, today), [entries, today]);
  const kataName = useMemo(() => new Map(katas.map((k) => [k.slug, k.name.romaji])), [katas]);
  const neverPracticed = katas.filter((k) => !stats.kataPractice.some((p) => p.slug === k.slug));
  const sorted = useMemo(() => [...entries].sort((a, b) => b.date.localeCompare(a.date)), [entries]);

  const toggle = <T,>(list: readonly T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  function save(e: FormEvent) {
    e.preventDefault();
    const entry: TrainingEntry = {
      id: crypto.randomUUID(),
      date,
      minutes,
      focus,
      katas: focus.includes("kata") ? chosenKatas : [],
      intensity,
      notes: notes.trim() || null,
    };
    setEntries((list) => [...list, entry]);
    setChosenKatas([]);
    setNotes("");
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  function remove(id: string) {
    if (window.confirm("Apagar este treino do diário?")) setEntries((list) => list.filter((x) => x.id !== id));
  }

  function exportDiary() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: `diario-de-treino-${today}.json` });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importDiary(file: File) {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!Array.isArray(parsed)) throw new Error();
      const valid = parsed.filter(
        (x): x is TrainingEntry =>
          typeof x?.id === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x?.date) && typeof x?.minutes === "number" && Array.isArray(x?.focus) && Array.isArray(x?.katas),
      );
      setEntries((list) => {
        const ids = new Set(list.map((x) => x.id));
        return [...list, ...valid.filter((x) => !ids.has(x.id))];
      });
      window.alert(`${valid.length} treinos lidos do arquivo.`);
    } catch {
      window.alert("Não consegui ler esse arquivo. Use um arquivo exportado por este diário.");
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-10">
        <form onSubmit={save} className="glass space-y-6 rounded-3xl p-6 sm:p-8">
          <h2 className="section-title">Novo treino</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              <span className="eyebrow mb-1.5 block">Data</span>
              <input type="date" required value={date} max={today} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
            </label>
            <label className="text-sm">
              <span className="eyebrow mb-1.5 block">Duração (minutos)</span>
              <input
                type="number"
                required
                min={5}
                max={600}
                step={5}
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 tabular-nums"
              />
            </label>
          </div>

          <fieldset>
            <legend className="eyebrow mb-2">O que treinou</legend>
            <div className="flex flex-wrap gap-2">
              {TRAINING_FOCUSES.map((f) => (
                <button key={f} type="button" aria-pressed={focus.includes(f)} onClick={() => setFocus((x) => toggle(x, f))} className={chip(focus.includes(f))}>
                  {trainingFocusLabel[f]}
                </button>
              ))}
            </div>
          </fieldset>

          {focus.includes("kata") && (
            <fieldset>
              <legend className="eyebrow mb-2">Katas</legend>
              <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
                {katas.map((k) => (
                  <button
                    key={k.slug}
                    type="button"
                    aria-pressed={chosenKatas.includes(k.slug)}
                    onClick={() => setChosenKatas((x) => toggle(x, k.slug))}
                    className={cn(chip(chosenKatas.includes(k.slug)), "px-2.5 py-1 text-xs")}
                  >
                    {k.name.romaji}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend className="eyebrow mb-2">Intensidade: {INTENSITY[intensity - 1]}</legend>
            <div className="flex gap-2">
              {INTENSITY.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  aria-pressed={intensity === i + 1}
                  onClick={() => setIntensity(i + 1)}
                  className={cn("h-8 flex-1 rounded-lg border transition-colors", i < intensity ? "border-shu-500 bg-shu-500" : "border-border bg-muted")}
                  style={i < intensity ? { opacity: 0.4 + (i + 1) * 0.12 } : undefined}
                />
              ))}
            </div>
          </fieldset>

          <label className="block text-sm">
            <span className="eyebrow mb-1.5 block">Anotações</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="O que o sensei corrigiu, o que quer melhorar…"
              className="w-full rounded-xl border border-border bg-background px-3 py-2"
            />
          </label>

          <div className="flex items-center gap-4">
            <Button type="submit" size="lg" disabled={focus.length === 0}>
              <PlusIcon /> Salvar treino
            </Button>
            {saved && <span className="text-sm text-emerald-600" role="status">Treino salvo.</span>}
          </div>
        </form>

        <section aria-labelledby="historico">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="historico" className="section-title">
              Histórico
            </h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={exportDiary} disabled={entries.length === 0}>
                <DownloadIcon /> Exportar
              </Button>
              <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                <UploadIcon /> Importar
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept="application/json"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void importDiary(file);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
          {!ready ? (
            <p className="mt-4 text-muted-foreground">Lendo o diário…</p>
          ) : sorted.length === 0 ? (
            <p className="mt-4 text-muted-foreground">Nenhum treino anotado ainda.</p>
          ) : (
            <ol className="mt-6 space-y-3">
              {sorted.map((e) => (
                <li key={e.id} className="glass flex gap-4 rounded-2xl p-4">
                  <div className="w-16 shrink-0 text-center">
                    <p className="font-serif text-2xl font-semibold leading-none">{e.date.slice(8)}</p>
                    <p className="text-xs text-muted-foreground">{formatMonth(e.date)}</p>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">
                      {e.minutes} min · {e.focus.map((f) => trainingFocusLabel[f]).join(", ")}
                      <span className="ml-2 text-xs text-muted-foreground">{INTENSITY[e.intensity - 1]}</span>
                    </p>
                    {e.katas.length > 0 && (
                      <p className="mt-1 flex flex-wrap gap-1">
                        {e.katas.map((slug) => (
                          <Link key={slug} href={`/katas/${slug}`} className="rounded-md bg-muted px-1.5 py-0.5 text-xs hover:text-shu-600 dark:hover:text-shu-400">
                            {kataName.get(slug) ?? slug}
                          </Link>
                        ))}
                      </p>
                    )}
                    {e.notes && <p className="mt-1.5 whitespace-pre-line text-muted-foreground">{e.notes}</p>}
                  </div>
                  <button type="button" onClick={() => remove(e.id)} aria-label="Apagar treino" className="self-start text-muted-foreground hover:text-shu-600">
                    <Trash2Icon className="size-4" />
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <div className="grid grid-cols-2 gap-3">
          {[
            [stats.sessionsLast30Days, "treinos em 30 dias"],
            [`${Math.round(stats.minutesLast30Days / 6) / 10}h`, "em 30 dias"],
            [stats.currentWeekStreak, stats.currentWeekStreak === 1 ? "semana seguida" : "semanas seguidas"],
            [stats.totalSessions, "treinos no total"],
          ].map(([value, label]) => (
            <div key={String(label)} className="glass rounded-2xl p-4">
              <p className="font-serif text-3xl font-semibold tabular-nums">{ready ? value : "–"}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        <div className="glass rounded-2xl p-5">
          <h2 className="font-semibold">Katas mais treinadas</h2>
          {stats.kataPractice.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Anote katas nos treinos para ver aqui.</p>
          ) : (
            <ul className="mt-3 space-y-1.5 text-sm">
              {stats.kataPractice.slice(0, 8).map((k) => (
                <li key={k.slug} className="flex justify-between gap-2">
                  <Link href={`/katas/${k.slug}`} className="hover:text-shu-600 hover:underline dark:hover:text-shu-400">
                    {kataName.get(k.slug) ?? k.slug}
                  </Link>
                  <span className="rounded-full bg-muted px-2 text-xs tabular-nums text-muted-foreground">{k.times}×</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {ready && entries.length > 0 && neverPracticed.length > 0 && (
          <div className="glass rounded-2xl p-5">
            <h2 className="font-semibold">Ainda não treinadas</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {neverPracticed.length} katas do Shotokan.{" "}
              <Link href="/roleta" className="text-shu-600 hover:underline dark:text-shu-400">
                A roleta “pelo diário” puxa por elas.
              </Link>
            </p>
            <p className="mt-3 text-sm leading-relaxed">{neverPracticed.slice(0, 10).map((k) => k.name.romaji).join(", ")}
              {neverPracticed.length > 10 && "…"}</p>
          </div>
        )}

        <p className="text-xs leading-relaxed text-muted-foreground">
          O diário fica salvo só neste navegador; ninguém mais vê. Use Exportar para guardar uma cópia ou levar para outro aparelho.
        </p>
      </aside>
    </div>
  );
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
function formatMonth(day: string) {
  return `${MONTHS[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
}
