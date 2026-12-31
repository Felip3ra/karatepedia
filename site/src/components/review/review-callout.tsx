import { BadgeCheckIcon } from "lucide-react";
import Link from "next/link";
import type { ReportableType } from "@/domain/editorial/error-report";
import type { ReviewStatus } from "@/domain/shared/review-status";
import { ReportError } from "./report-error";

/** No fim das katas e técnicas: avisar um erro ou chamar um instrutor para revisar. */
export function ReviewCallout({ type, slug, title, status }: { type: ReportableType; slug: string; title: string; status: ReviewStatus }) {
  return (
    <section aria-label="Revisão" className="glass flex flex-wrap items-center gap-4 rounded-2xl p-5">
      <BadgeCheckIcon className="size-6 shrink-0 text-shu-500" aria-hidden />
      <p className="min-w-56 flex-1 text-sm leading-relaxed text-muted-foreground">
        {status === "reviewed" ? "Esta página já foi revisada por um instrutor." : "Esta página ainda não foi revisada por um instrutor."} Viu algo
        diferente do que aprendeu? Avise. Conhece um sensei que possa conferir?{" "}
        <Link href="/revisores" className="font-medium text-foreground underline underline-offset-4 hover:text-shu-600 dark:hover:text-shu-400">
          Convide
        </Link>
        .
      </p>
      <ReportError type={type} slug={slug} label={title} />
    </section>
  );
}
