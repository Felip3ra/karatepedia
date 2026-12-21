import type { Mail, Mailer } from "@/application/ports/accounts";

/**
 * Envio de e-mail.
 * - Com RESEND_API_KEY e MAIL_FROM: envia pelo Resend (resend.com, plano gratuito).
 * - Sem eles, no desenvolvimento: escreve o e-mail no terminal do servidor, para testar o fluxo.
 * - Sem eles, em produção: não há envio, e a opção "Esqueci a senha" não aparece.
 */
export interface MailOptions {
  readonly resendApiKey?: string;
  readonly from?: string;
  readonly production: boolean;
}

export function mailOptionsFromEnv(env: Record<string, string | undefined>): MailOptions {
  return { resendApiKey: env.RESEND_API_KEY?.trim(), from: env.MAIL_FROM?.trim(), production: env.NODE_ENV === "production" };
}

export class ResendMailer implements Mailer {
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  async send(mail: Mail): Promise<void> {
    const response = await this.fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: this.from, to: [mail.to], subject: mail.subject, text: mail.text }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) console.error(`Falha ao enviar e-mail (Resend ${response.status}).`);
  }
}

export const consoleMailer: Mailer = {
  async send(mail) {
    console.info(`\n[e-mail de desenvolvimento] Para: ${mail.to}\nAssunto: ${mail.subject}\n\n${mail.text}\n`);
  },
};

/** Nulo quando não há como enviar e-mail em produção. */
export function mailerFromOptions(options: MailOptions): Mailer | null {
  if (options.resendApiKey && options.from) return new ResendMailer(options.resendApiKey, options.from);
  return options.production ? null : consoleMailer;
}
