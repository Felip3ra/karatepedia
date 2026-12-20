export interface NavItem {
  readonly href: string;
  readonly label: string;
  readonly kanji: string;
  /** Página ainda não migrada para a versão Next.js; aparece desabilitada. */
  readonly soon?: boolean;
}

/** Navegação principal: o conteúdo de referência. */
export const mainNav: readonly NavItem[] = [
  { href: "/katas", label: "Katas", kanji: "型" },
  { href: "/tecnicas", label: "Técnicas", kanji: "技" },
  { href: "/glossario", label: "Glossário", kanji: "語" },
  { href: "/estilos", label: "Estilos", kanji: "流", soon: true },
  { href: "/mestres", label: "Mestres", kanji: "師", soon: true },
  { href: "/historia", label: "História", kanji: "史", soon: true },
];

/** Rodapé: o restante, agrupado. */
export const footerNav: readonly { readonly title: string; readonly items: readonly NavItem[] }[] = [
  {
    title: "Aprender",
    items: [
      { href: "/katas", label: "Katas", kanji: "型" },
      { href: "/tecnicas", label: "Técnicas", kanji: "技" },
      { href: "/kihon", label: "Kihon", kanji: "基", soon: true },
      { href: "/kumite", label: "Kumite", kanji: "組", soon: true },
      { href: "/graduacao", label: "Graduação", kanji: "級", soon: true },
    ],
  },
  {
    title: "Consultar",
    items: [
      { href: "/glossario", label: "Glossário", kanji: "語" },
      { href: "/regras", label: "Regras de competição", kanji: "試", soon: true },
      { href: "/armas-naturais", label: "Armas naturais", kanji: "拳", soon: true },
      { href: "/kyusho", label: "Kyūsho", kanji: "急", soon: true },
      { href: "/fontes", label: "Fontes", kanji: "典", soon: true },
    ],
  },
  {
    title: "Praticar",
    items: [
      { href: "/quiz", label: "Quiz", kanji: "問", soon: true },
      { href: "/flashcards", label: "Flashcards", kanji: "札", soon: true },
      { href: "/pergunte", label: "Pergunte ao Karatepedia", kanji: "質", soon: true },
    ],
  },
];

const allItems = [...mainNav, ...footerNav.flatMap((g) => g.items)];
const availableRoots = new Set(["/", ...allItems.filter((i) => !i.soon).map((i) => i.href)]);

/**
 * Se um link interno leva a uma página que já existe nesta versão do site.
 * Enquanto a migração não termina, links para páginas futuras ficam escondidos em vez de dar 404.
 */
export function isAvailable(href: string): boolean {
  if (!href.startsWith("/")) return true;
  const path = href.split(/[?#]/)[0];
  const root = `/${path.split("/")[1] ?? ""}`;
  return availableRoots.has(path) || availableRoots.has(root);
}
