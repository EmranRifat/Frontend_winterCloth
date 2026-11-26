"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/data/mockProducts";
import { useI18n } from "@/i18n/I18nProvider";

export default function CategoryShowcase() {
  const { dict, localePath } = useI18n();
  const catItems = dict.home.categories.items as Record<
    string,
    { name: string; tagline: string }
  >;

  return (
    <section className="py-20 lg:py-28 bg-slate-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
              {dict.home.categories.eyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-950 uppercase tracking-tight mt-1">
              {dict.home.categories.title}
            </h2>
          </div>
          <Link
            href={localePath("/shop")}
            className="text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-sky-700 flex items-center gap-1.5 transition self-start md:self-auto group"
          >
            <span>{dict.home.categories.viewAll}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((cat) => {
            const localized = catItems[cat.id];
            const name = localized?.name ?? cat.name;
            const tagline = localized?.tagline ?? cat.tagline;

            return (
              <Link
                key={cat.id}
                href={localePath(`/shop?category=${cat.slug}`)}
                className="group relative h-96 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 bg-slate-900"
              >
                <Image
                  src={cat.image}
                  alt={name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-85 group-hover:opacity-95"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent transition-opacity group-hover:opacity-80" />

                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-white/20 backdrop-blur-md text-white border border-white/20">
                    {cat.itemCount} {dict.common.styles}
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-widest text-sky-300">
                      {tagline}
                    </p>
                    <h3 className="font-serif text-2xl font-bold text-white uppercase mt-0.5 group-hover:text-sky-200 transition">
                      {name}
                    </h3>
                  </div>

                  <div className="w-10 h-10 rounded-full bg-white/10 group-hover:bg-white text-white group-hover:text-slate-950 flex items-center justify-center backdrop-blur-md transition-all duration-300 group-hover:scale-110">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
