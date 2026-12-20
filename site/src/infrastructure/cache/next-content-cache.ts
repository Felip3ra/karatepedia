import { updateTag } from "next/cache";
import type { ContentCache } from "@/application/ports/editorial";

/**
 * As páginas públicas são cacheadas com a tag "content". Chamado só de Server Actions,
 * então quem salvou já vê a página nova (updateTag).
 */
export const nextContentCache: ContentCache = {
  invalidate: () => updateTag("content"),
};
