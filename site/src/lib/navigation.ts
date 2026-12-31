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
  { href: "/estilos", label: "Estilos", kanji: "流" },
  { href: "/mestres", label: "Mestres", kanji: "師" },
  { href: "/historia", label: "História", kanji: "史" },
];

/** Rodapé e menu "Explorar": o site inteiro, agrupado. */
export const footerNav: readonly { readonly title: string; readonly items: readonly NavItem[] }[] = [
  {
    title: "Aprender",
    items: [
      { href: "/katas", label: "Katas", kanji: "型" },
      { href: "/tecnicas", label: "Técnicas", kanji: "技" },
      { href: "/bunkai", label: "Bunkai", kanji: "分" },
      { href: "/kihon", label: "Kihon", kanji: "基" },
      { href: "/kumite", label: "Kumite", kanji: "組" },
      { href: "/graduacao", label: "Graduação", kanji: "級" },
    ],
  },
  {
    title: "Conhecer",
    items: [
      { href: "/estilos", label: "Estilos", kanji: "流" },
      { href: "/mestres", label: "Mestres", kanji: "師" },
      { href: "/historia", label: "História", kanji: "史" },
      { href: "/filosofia", label: "Filosofia", kanji: "道" },
    ],
  },
  {
    title: "Consultar",
    items: [
      { href: "/glossario", label: "Glossário", kanji: "語" },
      { href: "/regras", label: "Regras de competição", kanji: "試" },
      { href: "/armas-naturais", label: "Armas naturais", kanji: "拳" },
      { href: "/kyusho", label: "Kyūsho", kanji: "急" },
      { href: "/fontes", label: "Fontes", kanji: "典" },
      { href: "/revisores", label: "Para instrutores", kanji: "校" },
    ],
  },
  {
    title: "Praticar",
    items: [
      { href: "/graduacao/preparar", label: "Preparar o exame", kanji: "審" },
      { href: "/kumite/placar", label: "Placar de kumite", kanji: "試" },
      { href: "/kumite/chave", label: "Chaveamento", kanji: "組" },
      { href: "/roleta", label: "Roleta de katas", kanji: "輪" },
      { href: "/diario", label: "Diário de treino", kanji: "記" },
      { href: "/flashcards", label: "Flashcards", kanji: "札" },
      { href: "/quiz", label: "Quiz", kanji: "問" },
      { href: "/pergunte", label: "Pergunte ao Karatepedia", kanji: "質" },
    ],
  },
];

const allItems = [...mainNav, ...footerNav.flatMap((g) => g.items)];
const availableRoots = new Set(["/", "/conta", "/admin", "/organizacoes", "/convite", ...allItems.filter((i) => !i.soon).map((i) => i.href)]);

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
