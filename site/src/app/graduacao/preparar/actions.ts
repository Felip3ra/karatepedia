"use server";

import { useCases } from "@/composition/container";
import { getCurrentUser } from "@/lib/session";

/** Marca ou desmarca um item da preparação para exame da pessoa logada. */
export async function markExamItemAction(itemKey: string, done: boolean): Promise<{ readonly error?: string }> {
  const result = await useCases.markExamItem.execute(await getCurrentUser(), { itemKey, done });
  return result.ok ? {} : { error: result.error };
}
