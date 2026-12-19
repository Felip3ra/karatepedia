import { footerNav, mainNav } from "@/lib/navigation";
import { Brand } from "./brand";
import { MainNav } from "./main-nav";
import { MobileNav } from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-6">
        <Brand />
        <MainNav items={mainNav} />
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <MobileNav groups={footerNav} />
        </div>
      </div>
    </header>
  );
}
