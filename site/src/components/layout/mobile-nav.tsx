"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavItem } from "@/lib/navigation";

export function MobileNav({ groups }: { groups: readonly { title: string; items: readonly NavItem[] }[] }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu" />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="right" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-serif text-xl">Karatepedia</SheetTitle>
        </SheetHeader>
        <div className="space-y-6 px-4 pb-8">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="eyebrow mb-2">{group.title}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.href}>
                    {item.soon ? (
                      <span className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground/60">
                        <span className="kanji w-5 text-center">{item.kanji}</span>
                        {item.label}
                        <span className="ml-auto text-[0.65rem] uppercase tracking-wider">em breve</span>
                      </span>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                      >
                        <span className="kanji w-5 text-center text-shu-500">{item.kanji}</span>
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
