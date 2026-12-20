import { Suspense } from "react";
import { footerNav, mainNav } from "@/lib/navigation";
import { Brand } from "./brand";
import { ExploreMenu } from "./explore-menu";
import { MainNav, MainNavLinks } from "./main-nav";
import { MobileNav } from "./mobile-nav";
import { SearchCommand } from "./search-command";
import { ThemeToggle } from "./theme-toggle";
import { SignInLink, UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 print:hidden border-b border-border/60 bg-background/75 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-4">
        <Brand />
        <div className="ml-4 flex items-center">
          <Suspense fallback={<MainNavLinks items={mainNav} pathname="" />}>
            <MainNav items={mainNav} />
          </Suspense>
          <ExploreMenu groups={footerNav} />
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <SearchCommand />
          <ThemeToggle />
          <Suspense fallback={<SignInLink />}>
            <UserMenu />
          </Suspense>
          <MobileNav groups={footerNav} />
        </div>
      </div>
    </header>
  );
}
