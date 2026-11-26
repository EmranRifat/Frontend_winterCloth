"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, X, Compass, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export default function AnnouncementBar() {
  const { dict, localePath } = useI18n();
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-slate-950 text-slate-200 text-xs tracking-wider uppercase border-b border-slate-800 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        <div className="hidden md:flex items-center space-x-4 text-slate-400">
          <span className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            {dict.announcement.testedIn}
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            {dict.announcement.lifetimeWarranty}
          </span>
        </div>

        <div className="flex-1 text-center font-medium text-slate-100 flex items-center justify-center gap-2">
          <Sparkles className="w-3 h-3 text-amber-400 animate-pulse hidden sm:inline" />
          <span>
            {dict.announcement.freeShippingPrefix}{" "}
            <span className="text-sky-300 font-mono font-bold">ARCTIC10</span>{" "}
            {dict.announcement.freeShippingSuffix}
          </span>
          <Link
            href={localePath("/shop")}
            className="underline underline-offset-4 hover:text-sky-300 ml-1 font-semibold transition"
          >
            {dict.announcement.shopNow}
          </Link>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-slate-400 hidden lg:inline font-mono text-[11px]">USD ($)</span>
          <button
            onClick={() => setIsVisible(false)}
            aria-label={dict.announcement.closeNotification}
            className="text-slate-400 hover:text-white transition p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
