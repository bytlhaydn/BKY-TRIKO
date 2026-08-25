import { NextResponse, type NextRequest } from "next/server";

/**
 * Sadece iyimser (optimistic) kontrol yapar: oturum çerezi var mı?
 *
 * Burada veritabanına gidilmez - proxy her istekte, prefetch edilen
 * rotalarda bile çalışır. Gerçek yetki kontrolü src/lib/dal.ts içinde,
 * veriye en yakın noktada yapılır.
 */

const PROTECTED_PREFIXES = ["/yonetim", "/hesabim"];

// Yönetim panelinin kendi giriş sayfası; korumaya takılırsa kendine
// yönlendirip sonsuz döngü yaratır.
const ADMIN_LOGIN_PATH = "/yonetim/giris";

/**
 * /yonetim altındaki isteklere x-admin-area header'ı ekler; root layout
 * bunu okuyup mağaza header/footer'ını (SiteHeader/SiteFooter) gizler.
 * Panel kendi arayüzünü kuruyor, müşteri vitrini üstte görünmemeli.
 */
function withAdminAreaHeader(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/yonetim")) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.set("x-admin-area", "1");
  return NextResponse.next({ request: { headers } });
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === ADMIN_LOGIN_PATH) return withAdminAreaHeader(request);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!isProtected) return NextResponse.next();

  // Auth.js çerez adı production'da __Secure- ön ekiyle geliyor.
  const hasSessionCookie =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token");

  if (!hasSessionCookie) {
    const isAdminArea = pathname === "/yonetim" || pathname.startsWith("/yonetim/");
    const loginUrl = new URL(isAdminArea ? ADMIN_LOGIN_PATH : "/giris", request.url);
    loginUrl.searchParams.set("devam", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return withAdminAreaHeader(request);
}

export const config = {
  matcher: ["/yonetim/:path*", "/hesabim/:path*"],
};
