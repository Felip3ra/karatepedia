import { BadgeCheckIcon, ClockIcon, PencilLineIcon } from "lucide-react";
import type { ReviewStatus } from "@/domain/shared/review-status";
import { reviewStatusLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

const styles: Record<ReviewStatus, { icon: typeof ClockIcon; className: string }> = {
  reviewed: {
    icon: BadgeCheckIcon,
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300",
  },
  pendingReview: {
    icon: ClockIcon,
    className: "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
  },
  draft: { icon: PencilLineIcon, className: "bg-muted text-muted-foreground ring-border" },
};

export function ReviewBadge({ status, compact = false }: { status: ReviewStatus; compact?: boolean }) {
  const { icon: Icon, className } = styles[status];
  return (
    <span
      title={reviewStatusLabel[status]}
      className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", className)}
    >
      <Icon className="size-3.5" aria-hidden />
      {compact ? <span className="sr-only">{reviewStatusLabel[status]}</span> : reviewStatusLabel[status]}
    </span>
  );
}
