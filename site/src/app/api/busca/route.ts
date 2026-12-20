import { getSearchIndex } from "@/lib/content";
import { isAvailable } from "@/lib/navigation";

/** Índice da busca rápida (⌘K), servido como JSON estático e carregado só quando a busca é aberta. */
export async function GET() {
  const entries = await getSearchIndex();
  return Response.json(entries.filter((e) => isAvailable(e.url)));
}
