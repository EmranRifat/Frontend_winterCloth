export const locales = ["bn", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "bn";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const localeLabels: Record<
  Locale,
  { code: string; short: string; nativeName: string }
> = {
  bn: { code: "BN", short: "বাং", nativeName: "বাংলা" },
  en: { code: "EN", short: "EN", nativeName: "English" },
};

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function stripLocaleFromPath(pathname: string | null | undefined): string {
  if (!pathname) return "/";
  for (const locale of locales) {
    if (pathname === `/${locale}`) return "/";
    if (pathname.startsWith(`/${locale}/`)) {
      return pathname.slice(locale.length + 1);
    }
  }
  return pathname;
}

export function localizePath(locale: Locale, href: string): string {
  if (
    !href ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#")
  ) {
    return href;
  }

  const normalized = href.startsWith("/") ? href : `/${href}`;
  const stripped = stripLocaleFromPath(normalized);
  return stripped === "/" ? `/${locale}` : `/${locale}${stripped}`;
}
