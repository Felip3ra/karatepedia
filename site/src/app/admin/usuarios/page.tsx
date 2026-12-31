import type { Metadata } from "next";
import { AccessDenied, AdminPage } from "@/components/admin/admin-page";
import { ReviewerInvite } from "@/components/admin/reviewer-invite";
import { RoleToggle } from "@/components/admin/role-toggle";
import { useCases } from "@/composition/container";
import { ROLES } from "@/domain/accounts/account";
import { requireAccess } from "@/lib/admin";
import { roleDescription, roleLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Usuários" };

export default function UsersPage() {
  return (
    <AdminPage title="Usuários e papéis" description="Só administradores veem esta página. Ninguém tira o próprio acesso de administrador, e o site sempre mantém pelo menos um.">
      <Users />
    </AdminPage>
  );
}

async function Users() {
  const user = await requireAccess("/admin/usuarios", "admin");
  if (!user) return <AccessDenied what="gerenciar usuários" />;
  const result = await useCases.listUsers.execute(user);
  if (!result.ok) return <AccessDenied what="gerenciar usuários" />;
  return (
    <div className="space-y-6">
      <dl className="grid gap-3 sm:grid-cols-3">
        {ROLES.map((r) => (
          <div key={r} className="glass rounded-2xl p-4">
            <dt className="font-medium">{roleLabel[r]}</dt>
            <dd className="text-xs text-muted-foreground">{roleDescription[r]}</dd>
          </div>
        ))}
      </dl>
      <ReviewerInvite />
      <ul className="space-y-2">
        {result.value.map((u) => (
          <li key={u.id} className="glass flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{u.displayName}{u.id === user.id && <span className="text-muted-foreground"> (você)</span>}</p>
              <p className="truncate text-xs text-muted-foreground">{u.email}</p>
            </div>
            <div className="flex flex-wrap gap-4">
              {ROLES.map((r) => (
                <RoleToggle key={r} userId={u.id} userName={u.displayName} role={r} enabled={u.roles.includes(r)} />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
