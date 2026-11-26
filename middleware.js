import { NextResponse } from "next/server";

/**
 * Переключатель тенанта для локальной разработки.
 *
 *   http://localhost:3000/?__tenant=dreamsushi.ru   → показываем сайт этого домена
 *   http://localhost:3000/?__tenant=reset           → вернуться к PROJECT_NAME из env
 *
 * В production override выключен (домен — единственный источник правды),
 * включается только явно: ALLOW_TENANT_OVERRIDE=true.
 */

const LOCAL_HOST =
  /^(localhost|127(\.\d{1,3}){3}|0\.0\.0\.0|\[::1\])(:\d+)?$/i;
const DOMAIN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;

export const TENANT_COOKIE = "__tenant";

export function middleware(request) {
  const url = request.nextUrl;
  const raw = url.searchParams.get("__tenant");

  if (!raw) return NextResponse.next();

  const host = request.headers.get("host") || "";
  const isLocal = LOCAL_HOST.test(host);
  const allowed =
    process.env.NODE_ENV !== "production" ||
    isLocal ||
    process.env.ALLOW_TENANT_OVERRIDE === "true";

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.searchParams.delete("__tenant");

  if (!allowed) return NextResponse.redirect(redirectUrl);

  const value = raw.trim().toLowerCase();
  const response = NextResponse.redirect(redirectUrl);

  if (value === "reset" || value === "none" || value === "") {
    response.cookies.delete(TENANT_COOKIE);
    return response;
  }

  if (!DOMAIN.test(value)) return NextResponse.redirect(redirectUrl);

  response.cookies.set({
    name: TENANT_COOKIE,
    value,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    sameSite: "lax",
  });

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|imgs/|file/).*)"],
};
