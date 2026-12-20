"use client";

import { LogOutIcon, ShieldCheckIcon, UserIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { signOutAction } from "@/app/conta/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenuButton({ name, staff }: { name: string; staff: boolean }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" aria-label={`Conta de ${name}`}>
            <span className="grid size-7 place-items-center rounded-full bg-shu-500 text-xs font-semibold text-white">
              {initial}
            </span>
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/conta" />}>
          <UserIcon /> Minha conta
        </DropdownMenuItem>
        {staff && (
          <DropdownMenuItem render={<Link href="/admin" />}>
            <ShieldCheckIcon /> Painel editorial
          </DropdownMenuItem>
        )}
        <DropdownMenuItem render={<Link href="/organizacoes" />}>
          <UsersIcon /> Organizações
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOutAction()}>
          <LogOutIcon /> Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
