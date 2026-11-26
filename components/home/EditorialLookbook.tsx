"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles, MapPin } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

const LOOK_MEDIA = [
  {
    temperature: "-18°C",
    image:
      "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?q=80&w=1200&auto=format&fit=crop",
    link: "/shop?category=technical-shells",
  },
  {
    temperature: "-36°C",
    image:
      "https://images.unsplash.com/photo-1544923246-77307dd654cb?q=80&w=1200&auto=format&fit=crop",
    link: "/shop/apex-subzero-expedition-parka",
  },
  {
    temperature: "-12°C",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200&auto=format&fit=crop",
    link: "/shop/nordic-thermal-down-puffer-women",
  },
];

export default function EditorialLookbook() {
  const { dict, localePath } = useI18n();
  const lb = dict.home.lookbook;

  return (
    <section className="py-20 lg:py-28 bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-sky-400 text-xs font-mono font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lb.badge}</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
            {lb.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-light leading-relaxed">
            {lb.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {lb.looks.map((look, i) => {
            const media = LOOK_MEDIA[i];
            return (
              <div
                key={i}
                className="group bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 hover:border-slate-700 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <Image
                    src={media.image}
                    alt={look.headline}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />

                  <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] font-mono text-slate-300 border border-slate-800">
                    <MapPin className="w-3 h-3 text-sky-400" />
                    <span>{look.location}</span>
                  </div>

                  <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-sky-500/90 text-slate-950 text-[11px] font-mono font-bold">
                    {media.temperature}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-serif text-xl font-bold uppercase text-white group-hover:text-sky-300 transition">
                      {look.headline}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {look.caption}
                    </p>
                  </div>

                  <Link
                    href={localePath(media.link)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400 hover:text-white pt-2 transition group/link"
                  >
                    <span>{look.cta}</span>
                    <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
