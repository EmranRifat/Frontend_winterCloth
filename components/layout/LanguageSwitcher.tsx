"use client";

import React from "react";
import { Globe } from "lucide-react";
import { locales, localeLabels } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";

interface LanguageSwitcherProps {
  compact?: boolean;
  variant?: "light" | "dark";
  className?: string;
}

export default function LanguageSwitcher({
  compact = false,
  variant = "light",
  className = "",
}: LanguageSwitcherProps) {
  const { locale, dict, switchLocale } = useI18n();
  const isDark = variant === "dark";

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border p-0.5 ${
        isDark
          ? "border-slate-700 bg-slate-800/90"
          : "border-slate-200 bg-slate-100/90"
      } ${className}`}
      role="group"
      aria-label={dict.common.switchLanguage}
    >
      {!compact && (
        <Globe
          className={`ml-1.5 h-3.5 w-3.5 hidden sm:block ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        />
      )}
      {locales.map((loc) => {
        const isActive = locale === loc;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => switchLocale(loc)}
            aria-pressed={isActive}
            title={localeLabels[loc].nativeName}
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide transition-all duration-200 cursor-pointer ${
              isActive
                ? isDark
                  ? "bg-white text-slate-950 shadow-xs"
                  : "bg-slate-900 text-white shadow-xs"
                : isDark
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-slate-950"
            }`}
          >
            {localeLabels[loc].short}
          </button>
        );
      })}
    </div>
  );
}
