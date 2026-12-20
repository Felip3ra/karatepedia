import type { Picture } from "@/domain/shared/values";
import { cn } from "@/lib/utils";

/**
 * Imagem de licença livre (Wikimedia Commons) com o crédito obrigatório: autor, licença e página de origem.
 * Servida direto do Commons, sem otimização, para não reprocessar nem hospedar a imagem.
 */
export function CreditedPicture({ picture, alt, className }: { picture: Picture; alt: string; className?: string }) {
  return (
    <figure className={cn("glass overflow-hidden rounded-2xl", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem externa do Commons, exibida como está */}
      <img src={picture.url} alt={alt} loading="lazy" className="max-h-[28rem] w-full bg-muted object-contain" />
      <figcaption className="space-y-1 p-4 text-xs leading-relaxed text-muted-foreground">
        {picture.caption && <p className="text-sm text-foreground">{picture.caption}</p>}
        <p>
          {picture.author && <>Autor: {picture.author}. </>}
          {picture.license &&
            (picture.licenseUrl ? (
              <a href={picture.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
                {picture.license}
              </a>
            ) : (
              picture.license
            ))}
          {picture.sourcePage && (
            <>
              {" · "}
              <a href={picture.sourcePage} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
                Wikimedia Commons
              </a>
            </>
          )}
        </p>
      </figcaption>
    </figure>
  );
}
