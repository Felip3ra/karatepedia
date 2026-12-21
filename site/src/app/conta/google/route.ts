import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { useCases } from "@/composition/container";
import { GOOGLE_COOKIE, googleRedirectUri, safeNext } from "@/lib/session";

/** Início do login com o Google: guarda state e verificador num cookie curto e manda para o Google. */
export async function GET(request: NextRequest) {
  const start = useCases.signInWithGoogle.start(await googleRedirectUri());
  if (!start) return NextResponse.redirect(new URL("/conta/entrar", request.url));
  const next = safeNext(request.nextUrl.searchParams.get("proximo"));
  (await cookies()).set(GOOGLE_COOKIE, JSON.stringify({ state: start.state, verifier: start.codeVerifier, next }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // o Google volta com um GET de outro site: o cookie precisa ir junto
    path: "/conta/google",
    maxAge: 600,
  });
  return NextResponse.redirect(start.url);
}
