import type { Metadata } from "next";
import { PageHero } from "@/components/content/page-hero";
import { KataBrowser } from "@/components/katas/kata-browser";
import { getKataCatalog } from "@/lib/content";

export const metadata: Metadata = {
  title: "Katas",
  description: "Todas as katas do Shotokan e de outros estilos, na ordem de estudo, com embusen, passo a passo e vídeos oficiais.",
};

export default async function KatasPage() {
  const catalog = await getKataCatalog();

  return (
    <>
      <PageHero
        eyebrow="型 · Kata"
        title="Katas"
        watermark="型"
        description="Sequências de técnicas contra adversários imaginários: a memória viva do karatê. Escolha o estilo e siga a ordem de estudo."
      />
      <div className="container-page py-12">
        <KataBrowser catalog={catalog} />
      </div>
    </>
  );
}
