import type { Metadata } from "next";
import { SiteChat } from "@/components/chat/site-chat";
import { PageHero } from "@/components/content/page-hero";

export const metadata: Metadata = {
  title: "Pergunte ao Karatepedia",
  description: "Tire dúvidas de karatê com um assistente que responde só com o conteúdo do Karatepedia, citando as páginas usadas.",
};

export default function AskPage() {
  return (
    <>
      <PageHero
        eyebrow="質問 · Shitsumon"
        title="Pergunte ao Karatepedia"
        watermark="質"
        description="O assistente procura a resposta nas páginas do site e mostra de onde tirou cada informação. O que não está no site, ele não inventa: para isso, pergunte ao seu sensei."
      />
      <div className="container-page py-10">
        <SiteChat />
      </div>
    </>
  );
}
