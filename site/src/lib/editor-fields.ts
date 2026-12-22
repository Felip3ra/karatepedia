import type { EditableType } from "@/domain/editorial/editorial";

/** Como cada campo aparece no editor. Os limites e as regras ficam na aplicação (editorial/fields). */
export interface EditorField {
  readonly name: string;
  readonly label: string;
  readonly kind: "text" | "textarea" | "number" | "lines" | "term";
  readonly hint?: string;
  readonly rows?: number;
}

const name: EditorField = { name: "name", label: "Nome", kind: "term" };
const points: EditorField = { name: "points", label: "Pontos", kind: "lines", hint: "Um por linha.", rows: 6 };
const note: EditorField = {
  name: "note",
  label: "Aviso “Conferir”",
  kind: "textarea",
  rows: 2,
  hint: "Deixe em branco quando estiver conferido. Com texto, o item aparece na fila Conferir.",
};

export const editorFields: Record<EditableType, readonly EditorField[]> = {
  kata: [
    name,
    { name: "description", label: "Descrição", kind: "textarea", rows: 6 },
    { name: "formerName", label: "Outros nomes", kind: "text", hint: "Ex.: Passai." },
    { name: "meaning", label: "Significado do nome", kind: "textarea", rows: 4 },
    { name: "origin", label: "Origem e história", kind: "lines", rows: 8, hint: "Um parágrafo por linha." },
    { name: "debate", label: "Lenda ou fato?", kind: "textarea", rows: 4, hint: "O que é lenda, hipótese ou divergência entre as fontes." },
    { name: "embusenShape", label: "Forma do embusen", kind: "text", hint: "Ex.: I, H, T, cruz." },
    { name: "movementCount", label: "Quantidade de movimentos", kind: "number", hint: "Se houver passo a passo, precisa bater com ele." },
  ],
  technique: [
    name,
    { name: "summary", label: "Resumo", kind: "textarea", rows: 5 },
    { name: "contactSurface", label: "Superfície de contato", kind: "text" },
    { name: "executionSteps", label: "Passos de execução", kind: "lines", rows: 6, hint: "Um passo por linha." },
    { name: "commonErrors", label: "Erros comuns", kind: "lines", rows: 4, hint: "Um por linha." },
    { name: "styleNote", label: "Nota de estilo", kind: "textarea", rows: 3 },
  ],
  master: [
    name,
    { name: "role", label: "Papel", kind: "text", hint: "Ex.: fundador do Shotokan." },
    { name: "birthYear", label: "Ano de nascimento", kind: "number" },
    { name: "deathYear", label: "Ano de morte", kind: "number" },
    { name: "birthplace", label: "Local de nascimento", kind: "text" },
    { name: "summary", label: "Resumo", kind: "textarea", rows: 7 },
    { name: "dateNote", label: "Nota sobre as datas", kind: "textarea", rows: 2, hint: "Quando as fontes divergem." },
    { name: "highlights", label: "Destaques", kind: "lines", rows: 5, hint: "Um por linha." },
    { name: "teachers", label: "Professores", kind: "lines", rows: 3, hint: "Slug do mestre (ex.: itosu-anko) ou nome, um por linha." },
  ],
  style: [
    name,
    { name: "founder", label: "Fundador", kind: "text" },
    { name: "origin", label: "Origem", kind: "text" },
    { name: "description", label: "Descrição", kind: "textarea", rows: 7 },
    { name: "traits", label: "Características", kind: "lines", rows: 5, hint: "Uma por linha." },
    { name: "kataNote", label: "Nota sobre as katas", kind: "textarea", rows: 2 },
  ],
  glossary: [
    { name: "term", label: "Termo", kind: "term" },
    { name: "definition", label: "Definição", kind: "textarea", rows: 5 },
    { name: "seeAlso", label: "Veja também", kind: "text", hint: "Link interno, ex.: /tecnicas/oi-zuki." },
  ],
  competition: [
    { name: "title", label: "Título", kind: "text" },
    { name: "summary", label: "Resumo", kind: "textarea", rows: 5 },
    points,
    note,
  ],
  kumite: [name, { name: "summary", label: "Resumo", kind: "textarea", rows: 5 }, points, note],
};
