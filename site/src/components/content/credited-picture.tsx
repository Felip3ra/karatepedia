import type { Picture } from "@/domain/shared/values";
import { cn } from "@/lib/utils";

/**
 * Imagem de licença livre (Wikimedia Commons) com o crédito obrigatório: autor, licença e página de origem.
 * Servida direto do Commons, sem otimização, para não reprocessar nem hospedar a imagem.
 * Com `paper`, o fundo fica branco também no tema escuro: os desenhos de traço têm fundo transparente.
 */
export function CreditedPicture({
  picture,
  alt,
  className,
  paper = false,
  compact = false,
}: {
  picture: Picture;
  alt: string;
  className?: string;
  paper?: boolean;
  compact?: boolean;
}) {
  return (
    <figure className={cn("glass overflow-hidden rounded-2xl", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem externa do Commons, exibida como está */}
      <img
        src={picture.url}
        alt={alt}
        loading="lazy"
        className={cn("w-full object-contain", paper ? "bg-white" : "bg-muted", compact ? "h-36 p-2" : "max-h-[28rem]")}
      />
      <figcaption className={cn("space-y-1 text-xs leading-relaxed text-muted-foreground", compact ? "px-3 py-2" : "p-4")}>
        {picture.caption && !compact && <p className="text-sm text-foreground">{picture.caption}</p>}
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
