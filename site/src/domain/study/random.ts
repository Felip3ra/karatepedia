/** Fonte de aleatoriedade: um inteiro em [0, max). Injetada para os testes serem determinísticos. */
export type Random = (max: number) => number;

export const mathRandom: Random = (max) => Math.floor(Math.random() * max);

/** Embaralhamento de Fisher-Yates, sem mudar a lista original. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
