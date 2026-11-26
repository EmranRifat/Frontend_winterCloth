"use client";

import React, { createContext, useCallback, useContext, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LOCALE_COOKIE,
  Locale,
  localizePath,
  stripLocaleFromPath,
} from "./config";
import type { Dictionary } from "./get-dictionary";

interface I18nContextValue {
  locale: Locale;
  dict: Dictionary;
  localePath: (href: string) => string;
  switchLocale: (nextLocale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const localePath = useCallback(
    (href: string) => localizePath(locale, href),
    [locale]
  );

  const switchLocale = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locale) return;

      document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;

      const basePath = stripLocaleFromPath(pathname);
      const query =
        typeof window !== "undefined" ? window.location.search : "";
      const hash = typeof window !== "undefined" ? window.location.hash : "";
      const target = localizePath(nextLocale, basePath) + query + hash;

      router.push(target);
    },
    [locale, pathname, router]
  );

  const value = useMemo(
    () => ({ locale, dict, localePath, switchLocale }),
    [locale, dict, localePath, switchLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
