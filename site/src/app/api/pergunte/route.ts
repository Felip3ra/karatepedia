import { z } from "zod";
import { MAX_HISTORY_TURNS, MAX_QUESTION_LENGTH } from "@/domain/chat/site-chat";
import { useCases } from "@/composition/container";
import { getChatDocuments } from "@/lib/content";
import { RateLimiter } from "@/lib/rate-limit";

const body = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Escreva a pergunta.")
    .max(MAX_QUESTION_LENGTH, `A pergunta pode ter até ${MAX_QUESTION_LENGTH} caracteres.`),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(4000) }))
    .max(MAX_HISTORY_TURNS * 4)
    .default([]),
});

/** 30 perguntas por hora por endereço, por instância do servidor. */
const limiter = new RateLimiter(30, 60 * 60 * 1000);

/** POST /api/pergunte: responde só com o conteúdo do site. */
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!limiter.take(ip)) {
    return Response.json({ error: "Muitas perguntas seguidas. Espere um pouco e tente de novo." }, { status: 429 });
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Pedido inválido." }, { status: 400 });
  }

  const answer = await useCases.askSite.execute({
    question: parsed.data.question,
    history: parsed.data.history,
    documents: await getChatDocuments(),
    signal: request.signal,
  });
  return Response.json(answer);
}
