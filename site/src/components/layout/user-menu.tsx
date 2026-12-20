import { UserIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { isStaff } from "@/domain/accounts/account";
import { getCurrentUser } from "@/lib/session";
import { UserMenuButton } from "./user-menu-button";

/** Lê a sessão: fica atrás de um Suspense no cabeçalho, e o resto da página continua estático. */
export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return <SignInLink />;
  return <UserMenuButton name={user.displayName} staff={isStaff(user)} />;
}

export function SignInLink() {
  return (
    <Link href="/conta/entrar" aria-label="Entrar" className={buttonVariants({ variant: "ghost", size: "icon" })}>
      <UserIcon />
    </Link>
  );
}
