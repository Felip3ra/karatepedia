import type { Metadata } from "next";
import { Inter, Noto_Serif_JP } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const notoSerifJp = Noto_Serif_JP({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-noto-serif-jp",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "Karatepedia · A enciclopédia do karatê", template: "%s · Karatepedia" },
  description:
    "Katas movimento a movimento, técnicas com execução e erros comuns, glossário e história do karatê, com foco no Shotokan e sempre com fontes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${inter.variable} ${notoSerifJp.variable}`}>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <a
            href="#conteudo"
            className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Pular para o conteúdo
          </a>
          <SiteHeader />
          <main id="conteudo" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
