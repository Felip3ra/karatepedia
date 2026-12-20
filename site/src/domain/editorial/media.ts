import { fail, ok, type Result } from "../shared/result";
import type { Picture, Video } from "../shared/values";

/**
 * Regras de mídia: a Karatepedia não hospeda imagem nem vídeo de terceiros.
 * Imagens vêm da Wikimedia Commons com licença livre e crédito; vídeos são incorporados do YouTube com o canal.
 */
export const COMMONS_IMAGE_HOST = "https://upload.wikimedia.org/wikipedia/commons/";
export const COMMONS_PAGE_PREFIX = "https://commons.wikimedia.org/wiki/File:";
const FREE_LICENSES = ["domínio público", "public domain", "cc0", "cc by"];

/** Aceita domínio público, CC0, CC BY e CC BY-SA; recusa NC (não comercial) e ND (sem derivadas). */
export function isFreeLicense(license: string | null | undefined): boolean {
  const value = license?.trim() ?? "";
  if (!value || /\b(NC|ND)\b/.test(value)) return false;
  return FREE_LICENSES.some((l) => value.toLowerCase().startsWith(l));
}

export interface PictureInput {
  readonly url: string;
  readonly sourcePage: string;
  readonly author: string;
  readonly license: string;
  readonly licenseUrl: string;
  readonly caption: string;
}

/** Valida a imagem; URL vazia remove a imagem (devolve nulo). */
export function createPicture(input: PictureInput): Result<Picture | null> {
  const url = input.url.trim();
  if (!url) return ok(null);
  if (!url.startsWith(COMMONS_IMAGE_HOST))
    return fail("Use o endereço do arquivo na Wikimedia Commons (https://upload.wikimedia.org/wikipedia/commons/…).");
  if (!input.sourcePage.trim().startsWith(COMMONS_PAGE_PREFIX))
    return fail("Informe a página do arquivo na Commons (https://commons.wikimedia.org/wiki/File:…).");
  if (!input.author.trim())
    return fail('Informe o autor da imagem, como aparece na Commons (ou "Autor desconhecido").');
  if (!isFreeLicense(input.license))
    return fail("Só aceitamos domínio público, CC0, CC BY e CC BY-SA. Licenças NC ou ND não servem.");
  if (!input.caption.trim()) return fail("Descreva o que a imagem mostra: vira a legenda e o texto alternativo.");
  return ok({
    url,
    sourcePage: input.sourcePage.trim(),
    author: input.author.trim(),
    license: input.license.trim(),
    licenseUrl: input.licenseUrl.trim() || null,
    caption: input.caption.trim(),
  });
}

/** Lê o identificador de um link do YouTube (watch?v=, youtu.be/, /shorts/, /embed/, /live/); nulo para outro site. */
export function parseYouTubeId(link: string | null | undefined): string | null {
  let url: URL;
  try {
    url = new URL((link ?? "").trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let candidate: string | null = null;
  if (host === "youtu.be") candidate = url.pathname.replace(/^\/|\/$/g, "");
  else if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
    if (url.pathname === "/watch") candidate = url.searchParams.get("v");
    else {
      const parts = url.pathname.replace(/^\/|\/$/g, "").split("/");
      if (parts.length === 2 && ["shorts", "embed", "live"].includes(parts[0])) candidate = parts[1];
    }
  }
  return candidate && /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

export interface VideoInput {
  readonly url: string;
  readonly channel: string;
  readonly caption: string;
  readonly isVertical: boolean;
}

/** Valida o vídeo; link vazio remove o vídeo (devolve nulo). */
export function createVideo(input: VideoInput): Result<Video | null> {
  if (!input.url.trim()) return ok(null);
  const youTubeId = parseYouTubeId(input.url);
  if (!youTubeId)
    return fail("Use um link de vídeo do YouTube (youtube.com/watch?v=…, youtu.be/… ou youtube.com/shorts/…).");
  if (!input.channel.trim()) return fail("Informe o canal que publicou o vídeo: ele aparece como crédito.");
  if (!input.caption.trim())
    return fail("Descreva o que o vídeo mostra (ex.: demonstração em campeonato da JKA).");
  return ok({
    youTubeId,
    channel: input.channel.trim(),
    caption: input.caption.trim(),
    isVertical: input.isVertical || input.url.includes("/shorts/"),
  });
}
