import { Skeleton } from "@/components/ui/skeleton";

/** Esqueleto das páginas de detalhe (kata, técnica), com o mesmo desenho da página pronta. */
export function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando">
      <div className="border-b border-border/60">
        <div className="container-page space-y-4 py-14 sm:py-16">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-12 w-80 max-w-full" />
          <Skeleton className="h-4 w-56" />
          <div className="flex gap-3 pt-6">
            <Skeleton className="h-12 w-28 rounded-xl" />
            <Skeleton className="h-12 w-28 rounded-xl" />
          </div>
        </div>
      </div>
      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="mt-8 aspect-video w-full rounded-2xl" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
