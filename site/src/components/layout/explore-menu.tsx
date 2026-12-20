"use client";

import { ChevronDownIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { NavItem } from "@/lib/navigation";

/** Menu "Explorar" com todas as seções do site; as que ainda não foram migradas aparecem como "em breve". */
export function ExploreMenu({ groups }: { groups: readonly { title: string; items: readonly NavItem[] }[] }) {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-expanded:text-foreground lg:inline-flex">
        Explorar <ChevronDownIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[44rem] max-w-[calc(100vw-2rem)] p-2">
        <div className="grid grid-cols-4 gap-2">
          {groups.map((group) => (
              <DropdownMenuGroup key={group.title}>
                <DropdownMenuLabel className="eyebrow px-2 pb-1 pt-1.5">{group.title}</DropdownMenuLabel>
                {group.items.map((item) => (
                  <DropdownMenuItem
                    key={item.href}
                    disabled={item.soon}
                    onClick={() => router.push(item.href)}
                    className="gap-2.5 px-2 py-2"
                  >
                    <span className="kanji w-4 text-center text-shu-500">{item.kanji}</span>
                    <span className="flex-1">{item.label}</span>
                    {item.soon && <span className="text-[0.6rem] uppercase tracking-wider text-muted-foreground">breve</span>}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
