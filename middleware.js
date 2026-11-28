import { NextResponse } from "next/server";

/**
 * Локальные переключатели тенанта и шаблона.
 *
 *   http://localhost:3000/?__tenant=itle.ru
 *   http://localhost:3000/?__template=itle
 *   http://localhost:3000/?__template=reset
 *
 * В production оба переключателя выключены (домен и конфиг — единственный
 * источник правды), включаются только явно: ALLOW_TENANT_OVERRIDE /
 * ALLOW_TEMPLATE_OVERRIDE.
 */

const LOCAL_HOST =
  /^(localhost|127(\.\d{1,3}){3}|0\.0\.0\.0|\[::1\])(:\d+)?$/i;
const DOMAIN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;
const TEMPLATE_ID = /^[a-z][a-z0-9-]{1,39}$/;

export const TENANT_COOKIE = "__tenant";
export const TEMPLATE_COOKIE = "__template";

const isLocal = (host) => LOCAL_HOST.test(host || "");

export function middleware(request) {
  const url = request.nextUrl;
  const rawTenant = url.searchParams.get("__tenant");
  const rawTemplate = url.searchParams.get("__template");

  if (!rawTenant && !rawTemplate) return NextResponse.next();

  const host = request.headers.get("host") || "";
  const local = isLocal(host);
  const tenantAllowed =
    process.env.NODE_ENV !== "production" ||
    local ||
    process.env.ALLOW_TENANT_OVERRIDE === "true";
  const templateAllowed =
    process.env.NODE_ENV !== "production" ||
    local ||
    process.env.ALLOW_TEMPLATE_OVERRIDE === "true";

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.searchParams.delete("__tenant");
  redirectUrl.searchParams.delete("__template");

  const response = NextResponse.redirect(redirectUrl);

  if (rawTenant) {
    const value = rawTenant.trim().toLowerCase();
    const isReset = value === "reset" || value === "none" || value === "";
    if (tenantAllowed) {
      if (isReset) {
        response.cookies.delete(TENANT_COOKIE);
      } else if (DOMAIN.test(value)) {
        response.cookies.set({
          name: TENANT_COOKIE,
          value,
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
          sameSite: "lax",
        });
      }
    }
  }

  if (rawTemplate) {
    const value = rawTemplate.trim().toLowerCase();
    const isReset = value === "reset" || value === "none" || value === "";
    if (templateAllowed) {
      if (isReset) {
        response.cookies.delete(TEMPLATE_COOKIE);
      } else if (TEMPLATE_ID.test(value)) {
        response.cookies.set({
          name: TEMPLATE_COOKIE,
          value,
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
          sameSite: "lax",
        });
      }
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|imgs/|file/).*)"],
};
