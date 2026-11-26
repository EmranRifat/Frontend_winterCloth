"use client";

import React from "react";
import { Star, Quote, Compass } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export default function TestimonialsSection() {
  const { dict } = useI18n();
  const t = dict.home.testimonials;

  return (
    <section className="py-20 lg:py-28 bg-slate-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
            {t.eyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-black uppercase text-slate-950 tracking-tight">
            {t.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-light">
            {t.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {t.reviews.map((rev, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-6 relative"
            >
              <Quote className="w-8 h-8 text-slate-200 absolute top-6 right-6" />

              <div className="space-y-4">
                <div className="flex gap-1 text-amber-500">
                  {[...Array(5)].map((_, s) => (
                    <Star key={s} className="w-4 h-4 fill-amber-500" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <h4 className="font-serif text-sm font-bold text-slate-950 uppercase">
                    {rev.author}
                  </h4>
                  <p className="text-[11px] text-slate-500">{rev.role}</p>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-sky-700 bg-sky-50 px-2 py-1 rounded-full shrink-0">
                  <Compass className="w-3 h-3 text-sky-600" />
                  <span>{rev.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
