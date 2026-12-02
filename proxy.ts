import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  defaultLocale,
  hasLocale,
  LOCALE_COOKIE,
  locales,
  stripLocaleFromPath,
} from "./i18n/config";

const ADMIN_SESSION_COOKIE = "pc_admin_auth";
const ADMIN_SESSION_TOKEN = "pc_admin_verified_v2";

function resolvePreferredLocale(request: NextRequest) {
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  if (cookieLocale && hasLocale(cookieLocale)) {
    return cookieLocale;
  }
  return defaultLocale;
}

function isProtectedAdminPath(basePath: string) {
  const normalized = basePath.replace(/\/+$/, "") || "/";
  return (
    (normalized === "/admin" || normalized.startsWith("/admin/")) &&
    normalized !== "/admin/login"
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathnameLocale = locales.find(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  const activeLocale = pathnameLocale ?? resolvePreferredLocale(request);
  const basePath = stripLocaleFromPath(pathname);
  const normalizedBase = basePath.replace(/\/+$/, "") || "/";
  const hasAdminSession =
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value === ADMIN_SESSION_TOKEN;

  // Strictly block direct access to /admin or /[lang]/admin/* without valid pc_admin_auth cookie
  if (isProtectedAdminPath(normalizedBase) && !hasAdminSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = `/${activeLocale}/admin/login`;
    loginUrl.search = "";
    loginUrl.searchParams.set("redirect", `/${activeLocale}${normalizedBase}`);

    const response = NextResponse.redirect(loginUrl);
    response.headers.set("Cache-Control", "no-store, max-age=0");
    response.cookies.set(LOCALE_COOKIE, activeLocale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  // If already logged in as admin and visiting /admin/login, redirect to /admin
  // unless we were explicitly sent here to reset a stale/expired client session.
  const isSessionReset =
    request.nextUrl.searchParams.get("session") === "expired" ||
    request.nextUrl.searchParams.get("session") === "logged_out";

  if (normalizedBase === "/admin/login" && hasAdminSession && !isSessionReset) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = `/${activeLocale}/admin`;
    adminUrl.search = "";
    const response = NextResponse.redirect(adminUrl);
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  }

  if (pathnameLocale) {
    const response = NextResponse.next();
    if (normalizedBase === "/admin/login" && isSessionReset) {
      response.cookies.set(ADMIN_SESSION_COOKIE, "", {
        path: "/",
        maxAge: 0,
        sameSite: "lax",
      });
      response.headers.set("Cache-Control", "no-store, max-age=0");
    }
    if (isProtectedAdminPath(normalizedBase)) {
      response.headers.set("Cache-Control", "no-store, max-age=0");
    }
    if (request.cookies.get(LOCALE_COOKIE)?.value !== pathnameLocale) {
      response.cookies.set(LOCALE_COOKIE, pathnameLocale, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return response;
  }

  const url = request.nextUrl.clone();
  url.pathname =
    pathname === "/" ? `/${activeLocale}` : `/${activeLocale}${pathname}`;

  const response = NextResponse.redirect(url);
  response.cookies.set(LOCALE_COOKIE, activeLocale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|\\.well-known|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?)$).*)",
  ],
};
