import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { useCases } from "@/composition/container";
import { GOOGLE_COOKIE, googleRedirectUri, safeNext, startSession } from "@/lib/session";

interface Pending {
  readonly state?: string;
  readonly verifier?: string;
  readonly next?: string;
}

/** Volta do Google: confere o state, troca o código pela identidade e abre a sessão. */
export async function GET(request: NextRequest) {
  const store = await cookies();
  let pending: Pending = {};
  try {
    pending = JSON.parse(store.get(GOOGLE_COOKIE)?.value ?? "{}") as Pending;
  } catch {}
  store.delete({ name: GOOGLE_COOKIE, path: "/conta/google" });

  const params = request.nextUrl.searchParams;
  const result = await useCases.signInWithGoogle.finish({
    code: params.get("code"),
    state: params.get("state"),
    expectedState: pending.state,
    codeVerifier: pending.verifier,
    redirectUri: await googleRedirectUri(),
  });
  if (!result.ok) return NextResponse.redirect(new URL("/conta/entrar?erro=google", request.url));
  await startSession(result.value);
  return NextResponse.redirect(new URL(safeNext(pending.next), request.url));
}
