"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { acceptReviewerInviteAction } from "@/app/revisores/actions";
import { Button } from "@/components/ui/button";

export function AcceptReviewerInviteButton({ token }: { token: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      size="lg"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const result = await acceptReviewerInviteAction(token);
          if (result?.error) toast.error(result.error);
        })
      }
    >
      {pending ? "Aceitando…" : "Aceitar e revisar"}
    </Button>
  );
}
