"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShoppingBag, ExternalLink, Menu, Search, Bell } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export default function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const a = dict.admin;
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(localePath("/admin/products"));
    setQuery("");
  };

  return (

    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white/95 px-4 text-gray-900 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile toggle + Brand */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Toggle admin sidebar"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link href="/en" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-900 text-white shadow-sm transition group-hover:bg-gray-800">
            <ShoppingBag className="h-4 w-4 text-emerald-400 transition-transform group-hover:-rotate-6" />
          </div>

          <div className="leading-tight">
            <span className="block font-serif text-sm font-black uppercase tracking-[0.14em] text-gray-900 sm:text-base">
              {a.brandTitle}
            </span>
            <span className="block text-[10px] font-medium tracking-wide text-gray-400">
              {a.brandSubtitle}
            </span>
          </div>
        </Link>
      </div>

      {/* Center: Global Search */}
      <form
        onSubmit={handleSearch}
        className="relative hidden max-w-md flex-1 lg:block"
      >
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={a.headerSearch}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 transition focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/10"
        />
      </form>

      {/* Right: Actions + Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageSwitcher compact variant="light" />

        <Link
          href={localePath("/admin/logs")}
          title={a.notifications}
          aria-label={a.notifications}
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
        </Link>

        <Link
          href={localePath("/shop")}
          target="_blank"
          className="hidden items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 sm:inline-flex"
        >
          <span>{a.liveStore}</span>
          <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
        </Link>

        <div className="flex items-center gap-2.5 border-l border-gray-200 pl-3">
          <div className="relative h-8 w-8 overflow-hidden rounded-full border border-gray-200 bg-gray-100 ring-2 ring-gray-50">
            <Image
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
              alt="Store Manager Avatar"
              fill
              sizes="32px"
              className="object-cover"
            />
          </div>

          <div className="hidden text-left xl:block">
            <p className="text-xs font-bold leading-tight text-gray-900">
              Emran Hasan
            </p>
            <p className="text-[10px] font-medium text-gray-400">
              {a.directorRole}
            </p>
          </div>
        </div>
      </div>
    </header>

  );
}
