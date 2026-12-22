"use client";

/** Voz japonesa do navegador. A instalada no aparelho vem antes das que dependem de internet. */
function japaneseVoice(): SpeechSynthesisVoice | undefined {
  if (!("speechSynthesis" in window)) return undefined;
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("ja"));
  return voices.find((v) => v.localService) ?? voices[0];
}

/** Só há leitura com voz japonesa; outra voz leria o termo errado. */
export const hasJapaneseVoice = () => japaneseVoice() !== undefined;

/** As vozes do navegador carregam depois da página: acompanha o evento voiceschanged. */
export function subscribeVoices(onChange: () => void): () => void {
  if (!("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", onChange);
}

/** Lê o texto em japonês, interrompendo a leitura anterior. Devolve false quando não há voz japonesa. */
export function speakJapanese(text: string, rate = 1): boolean {
  const voice = japaneseVoice();
  if (!voice) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.voice = voice;
  utterance.rate = rate;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
}
