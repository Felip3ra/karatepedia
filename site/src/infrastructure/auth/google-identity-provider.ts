import { createHash } from "node:crypto";
import type { ExternalIdentity, IdentityProvider } from "@/application/ports/accounts";

/**
 * Login com o Google (OpenID Connect, fluxo de código com PKCE).
 * As credenciais ficam só no ambiente (GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET), nunca no repositório.
 * A identidade vem do endpoint userinfo, chamado com o token recém-emitido pelo próprio Google:
 * a conversa é servidor a servidor por HTTPS, então não é preciso validar a assinatura do id_token.
 */
export interface GoogleOptions {
  readonly clientId?: string;
  readonly clientSecret?: string;
}

export function googleOptionsFromEnv(env: Record<string, string | undefined>): GoogleOptions {
  return { clientId: env.GOOGLE_CLIENT_ID?.trim(), clientSecret: env.GOOGLE_CLIENT_SECRET?.trim() };
}

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const TIMEOUT_MS = 15_000;

export const pkceChallenge = (verifier: string) => createHash("sha256").update(verifier).digest("base64url");

export class GoogleIdentityProvider implements IdentityProvider {
  constructor(
    private readonly options: GoogleOptions,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  get isConfigured(): boolean {
    return !!this.options.clientId && !!this.options.clientSecret;
  }

  authorizationUrl({ state, codeVerifier, redirectUri }: { state: string; codeVerifier: string; redirectUri: string }): string {
    const params = new URLSearchParams({
      client_id: this.options.clientId ?? "",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: pkceChallenge(codeVerifier),
      code_challenge_method: "S256",
      prompt: "select_account",
    });
    return `${AUTH_URL}?${params}`;
  }

  async exchange({ code, codeVerifier, redirectUri }: { code: string; codeVerifier: string; redirectUri: string }): Promise<ExternalIdentity | null> {
    if (!this.isConfigured) return null;
    try {
      const tokenResponse = await this.fetcher(TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          code_verifier: codeVerifier,
          client_id: this.options.clientId!,
          client_secret: this.options.clientSecret!,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!tokenResponse.ok) return null;
      const { access_token } = (await tokenResponse.json()) as { access_token?: string };
      if (!access_token) return null;

      const infoResponse = await this.fetcher(USERINFO_URL, {
        headers: { Authorization: `Bearer ${access_token}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!infoResponse.ok) return null;
      const info = (await infoResponse.json()) as { sub?: string; email?: string; email_verified?: boolean | string; name?: string };
      if (!info.sub || !info.email) return null;
      return {
        subject: info.sub,
        email: info.email,
        emailVerified: info.email_verified === true || info.email_verified === "true",
        name: info.name ?? "",
      };
    } catch {
      return null;
    }
  }
}
