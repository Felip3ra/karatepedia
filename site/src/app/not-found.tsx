import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-28 text-center">
      <p className="kanji text-7xl text-shu-500/80">迷</p>
      <h1 className="mt-6 text-3xl font-bold">Página não encontrada</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Este caminho não existe no Karatepedia, ou ainda não foi migrado para a nova versão do site.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-8 h-10 px-5" })}>
        Voltar ao início
      </Link>
    </div>
  );
}
