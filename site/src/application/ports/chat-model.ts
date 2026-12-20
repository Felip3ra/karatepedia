import type { ChatTurn } from "@/domain/chat/site-chat";

/** Modelo de linguagem externo. A implementação decide o provedor; a chave fica no ambiente. */
export interface ChatModel {
  readonly isConfigured: boolean;
  /** Devolve o texto gerado, ou null se o provedor falhar (o chat então responde só com os trechos). */
  complete(instructions: string, conversation: readonly ChatTurn[], signal?: AbortSignal): Promise<string | null>;
}
