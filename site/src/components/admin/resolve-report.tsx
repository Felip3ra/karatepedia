"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { resolveReportAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function ResolveReport({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const resolve = (status: "fixed" | "dismissed") =>
    start(async () => {
      const result = await resolveReportAction(id, status);
      if (result.error) toast.error(result.error);
      else toast.success(result.message);
      router.refresh();
    });
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" disabled={pending} onClick={() => resolve("fixed")}>
        <CheckIcon /> Já corrigi
      </Button>
      <Button type="button" size="sm" variant="outline" disabled={pending} onClick={() => resolve("dismissed")}>
        <XIcon /> Não era erro
      </Button>
    </div>
  );
}
