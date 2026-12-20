import { InfoIcon, TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Nota em destaque: "conferir" para divergências entre fontes, "info" para observações. */
export function Callout({ kind = "info", title, children }: { kind?: "info" | "check"; title?: string; children: ReactNode }) {
  const Icon = kind === "check" ? TriangleAlertIcon : InfoIcon;
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-xl border p-4 text-sm leading-relaxed",
        kind === "check"
          ? "border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/5"
          : "border-border bg-muted/40",
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", kind === "check" ? "text-amber-600" : "text-shu-500")} aria-hidden />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}
