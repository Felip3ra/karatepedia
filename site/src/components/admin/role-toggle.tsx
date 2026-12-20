"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setRoleAction } from "@/app/admin/actions";
import type { Role } from "@/domain/accounts/account";
import { roleLabel } from "@/lib/labels";

export function RoleToggle({ userId, userName, role, enabled }: { userId: string; userName: string; role: Role; enabled: boolean }) {
  const [checked, setChecked] = useState(enabled);
  const [pending, start] = useTransition();
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="size-4 accent-shu-500"
        checked={checked}
        disabled={pending}
        aria-label={`${roleLabel[role]}: ${userName}`}
        onChange={(e) => {
          const next = e.target.checked;
          setChecked(next);
          start(async () => {
            const result = await setRoleAction(userId, role, next);
            if (result.error) {
              setChecked(!next);
              toast.error(result.error);
            } else toast.success(result.message);
          });
        }}
      />
      {roleLabel[role]}
    </label>
  );
}
