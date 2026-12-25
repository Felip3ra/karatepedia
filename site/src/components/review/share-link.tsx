"use client";

import { CheckIcon, CopyIcon, SendIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Link pronto para mandar a alguém: abre o compartilhar do aparelho, ou copia onde ele não existe. */
export function ShareLink({ path, text, label }: { path: string; text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  const copy = async () => {
    await navigator.clipboard.writeText(`${text} ${url()}`);
    setCopied(true);
  };
  const share = async () => {
    if (!navigator.share) return copy();
    // Fechar a janela de compartilhar sem escolher ninguém também cai aqui, e não é erro.
    await navigator.share({ title: "Karatepedia", text, url: url() }).catch(() => undefined);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" onClick={share}>
        <SendIcon /> {label}
      </Button>
      <Button type="button" variant="outline" onClick={copy}>
        {copied ? <CheckIcon /> : <CopyIcon />} {copied ? "Copiado" : "Copiar mensagem"}
      </Button>
    </div>
  );
}

/** Campo só de leitura com o link inteiro, para conferir antes de mandar. */
export function LinkPreview({ path }: { path: string }) {
  return (
    <Input
      readOnly
      value={`${window.location.origin}${path}`}
      aria-label="Link do convite"
      className="font-mono text-xs"
      onFocus={(e) => e.target.select()}
    />
  );
}
