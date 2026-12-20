import type { ChatModel } from "@/application/ports/chat-model";
import type { ChatTurn } from "@/domain/chat/site-chat";

/**
 * Configuração do modelo do chat, lida do ambiente. Serve qualquer provedor com a API de chat no formato da OpenAI,
 * como Google Gemini, Groq, OpenRouter ou um Ollama local. A chave nunca vai para o repositório:
 * fica em .env.local no desenvolvimento e nas variáveis de ambiente da Vercel em produção.
 */
export interface ChatModelOptions {
  readonly baseUrl?: string;
  readonly model?: string;
  readonly apiKey?: string;
}

export function chatOptionsFromEnv(env: Record<string, string | undefined>): ChatModelOptions {
  return { baseUrl: env.CHAT_BASE_URL, model: env.CHAT_MODEL, apiKey: env.CHAT_API_KEY };
}

const TIMEOUT_MS = 30_000;

interface CompletionResponse {
  readonly choices?: readonly { readonly message?: { readonly content?: string | null } }[];
}

/** Chama POST {baseUrl}/chat/completions. Qualquer falha vira null, e o chat responde só com os trechos. */
export class OpenAiCompatibleChatModel implements ChatModel {
  constructor(
    private readonly options: ChatModelOptions,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  get isConfigured(): boolean {
    return URL.canParse(this.options.baseUrl ?? "") && !!this.options.model?.trim();
  }

  async complete(instructions: string, conversation: readonly ChatTurn[], signal?: AbortSignal): Promise<string | null> {
    if (!this.isConfigured) return null;

    const timeout = AbortSignal.timeout(TIMEOUT_MS);
    try {
      const response = await this.fetcher(`${this.options.baseUrl!.replace(/\/+$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(this.options.apiKey ? { authorization: `Bearer ${this.options.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: this.options.model,
          messages: [{ role: "system", content: instructions }, ...conversation.map((t) => ({ role: t.role, content: t.text }))],
          temperature: 0.2,
          max_tokens: 700,
        }),
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      if (!response.ok) {
        console.warn(`O modelo do chat respondeu ${response.status}.`);
        return null;
      }
      const body = (await response.json()) as CompletionResponse;
      return body.choices?.[0]?.message?.content ?? null;
    } catch (error) {
      if (signal?.aborted) throw error;
      console.warn("Falha ao chamar o modelo do chat.", error instanceof Error ? error.message : error);
      return null;
    }
  }
}
