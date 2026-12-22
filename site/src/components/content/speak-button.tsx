"use client";

import { Volume2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { romajiToKana } from "@/domain/shared/kana";
import { speakJapanese } from "@/lib/japanese-voice";
import { cn } from "@/lib/utils";

/** Um pouco mais devagar que a fala normal, para dar tempo de ouvir as vogais longas. */
const RATE = 0.85;

/** Botão que lê o termo com a voz japonesa do navegador. Não aparece quando o texto não é romaji. */
export function SpeakButton({ romaji, className }: { romaji: string; className?: string }) {
  const kana = romajiToKana(romaji);
  if (!kana) return null;

  function speak() {
    if (speakJapanese(kana!, RATE)) return;
    toast.info("Este navegador não tem voz em japonês", {
      description: "No Windows, instale o idioma japonês em Configurações → Hora e idioma → Fala. No Chrome e no Edge, a voz costuma já vir pronta.",
    });
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      data-speak
      onClick={speak}
      aria-label={`Ouvir a pronúncia de ${romaji}`}
      title="Ouvir a pronúncia"
      className={cn("shrink-0 text-shu-600 dark:text-shu-400", className)}
    >
      <Volume2Icon />
    </Button>
  );
}
