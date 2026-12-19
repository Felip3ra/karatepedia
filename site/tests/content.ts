import { readFileSync } from "node:fs";
import path from "node:path";
import type { GlossaryTerm } from "@/domain/glossary/glossary-term";
import type { Kata } from "@/domain/katas/kata";
import type { Source } from "@/domain/sources/source";
import type { Style } from "@/domain/styles/style";
import type { Technique } from "@/domain/techniques/technique";

/** O conteúdo versionado em data/content, lido como o seed lê. */
function load<T>(name: string): T[] {
  return JSON.parse(readFileSync(path.join(__dirname, "..", "data", "content", `${name}.json`), "utf8")) as T[];
}

export const content = {
  sources: load<Source>("sources"),
  styles: load<Style>("styles"),
  techniques: load<Technique>("techniques"),
  katas: load<Kata>("katas"),
  glossary: load<GlossaryTerm>("glossary"),
};
