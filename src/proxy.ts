import { NextResponse, type NextRequest } from "next/server";

/**
 * Sadece iyimser (optimistic) kontrol yapar: oturum çerezi var mı?
 *
 * Burada veritabanına gidilmez - proxy her istekte, prefetch edilen
 * rotalarda bile çalışır. Gerçek yetki kontrolü src/lib/dal.ts içinde,
 * veriye en yakın noktada yapılır.
 */

const PROTECTED_PREFIXES = ["/yonetim", "/hesabim"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!isProtected) return NextResponse.next();

  // Auth.js çerez adı production'da __Secure- ön ekiyle geliyor.
  const hasSessionCookie =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token");

  if (!hasSessionCookie) {
    const loginUrl = new URL("/giris", request.url);
    loginUrl.searchParams.set("devam", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/yonetim/:path*", "/hesabim/:path*"],
};
