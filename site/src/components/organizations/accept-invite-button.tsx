"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { acceptInviteAction } from "@/app/organizacoes/actions";
import { Button } from "@/components/ui/button";

export function AcceptInviteButton({ token }: { token: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      size="lg"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const result = await acceptInviteAction(token);
          if (result?.error) toast.error(result.error);
        })
      }
    >
      {pending ? "Entrando…" : "Entrar na organização"}
    </Button>
  );
}
