"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ThermometerSnowflake, MessageCircle } from "lucide-react";
import HeroSwiper from "./HeroSwiper";
import { useI18n } from "@/i18n/I18nProvider";
import { useSiteSettingsStore } from "@/store/useSiteSettingsStore";

export default function HeroBanner() {
  const { dict, localePath } = useI18n();
  const h = dict.home.hero;
  const settings = useSiteSettingsStore((s) => s.settings);
  const hydrateSettings = useSiteSettingsStore((s) => s.hydrateSettings);

  useEffect(() => {
    hydrateSettings();
  }, [hydrateSettings]);

  const customHero = settings.hero;
  const text = (customValue: string, fallback: string) =>
    customValue && customValue.trim().length > 0 ? customValue : fallback;

  const badge = text(customHero.badge, h.badge);
  const titleStart = text(customHero.titleStart, h.titleStart);
  const titleAccent = text(customHero.titleAccent, h.titleAccent);
  const titleEnd = text(customHero.titleEnd, h.titleEnd);
  const description = text(customHero.description, h.description);
  const shopCta = text(customHero.shopCta, h.shopCta);
  const contactCta = text(customHero.contactCta, h.contactCta);
  const swiperTag = text(customHero.swiperTag, h.swiperTag);
  const swiperHeadline = text(customHero.swiperHeadline, h.swiperHeadline);

  const highlight1Title = text(customHero.highlight1Title, h.highlight1Title);
  const highlight1Sub = text(customHero.highlight1Sub, h.highlight1Sub);
  const highlight2Title = text(customHero.highlight2Title, h.highlight2Title);
  const highlight2Sub = text(customHero.highlight2Sub, h.highlight2Sub);
  const highlight3Title = text(customHero.highlight3Title, h.highlight3Title);
  const highlight3Sub = text(customHero.highlight3Sub, h.highlight3Sub);
  const highlight4Title = text(customHero.highlight4Title, h.highlight4Title);
  const highlight4Sub = text(customHero.highlight4Sub, h.highlight4Sub);

  return (
    <section className="relative bg-slate-950 overflow-hidden flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* LEFT: HERO CONTENT */}
          <div className="relative z-10 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800 border border-amber-500/40 text-amber-400 text-[10px] sm:text-xs uppercase tracking-widest font-semibold">
              <ThermometerSnowflake className="w-3.5 h-3.5 shrink-0" />
              <span>{badge}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.12]">
              {titleStart}
              <span className="text-amber-400">{titleAccent}</span>
              {titleEnd}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed max-w-xl">
              {description}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                href={localePath("/shop")}
                className="px-7 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-widest shadow-xl shadow-amber-500/10 transition-all duration-200 flex items-center justify-center gap-2 group active:scale-95"
              >
                <span>{shopCta}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href={localePath("/contact")}
                className="px-7 py-3.5 bg-slate-800 hover:bg-slate-700 text-white border border-amber-500/40 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-2 group active:scale-95"
              >
                <span>{contactCta}</span>
                <MessageCircle className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              </Link>
            </div>

            <div className="pt-6 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-5">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-lg font-black text-amber-400">
                  {highlight1Title}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  {highlight1Sub}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-mono text-lg font-black text-white">
                  {highlight2Title}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  {highlight2Sub}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-mono text-lg font-black text-white">
                  {highlight3Title}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  {highlight3Sub}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-mono text-lg font-black text-amber-400">
                  {highlight4Title}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  {highlight4Sub}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: HERO IMAGE CAROUSEL */}
          <div className="relative w-full max-w-xl mx-auto lg:max-w-none lg:translate-x-8 xl:translate-x-12">
            <div className="relative aspect-[4/3.8] sm:aspect-[4/3.2] lg:aspect-4/4.5 max-h-112.5 overflow-hidden rounded-3xl border border-amber-500/20 shadow-2xl shadow-black/30">
              <Suspense fallback={<div className="w-full h-full bg-slate-900 animate-pulse" />}>
                <HeroSwiper
                  heroImages={customHero.images}
                  swiperTag={swiperTag}
                  swiperHeadline={swiperHeadline}
                />
              </Suspense>
            </div>

            <div className="absolute -top-3 -right-3 w-20 h-20 border-t-2 border-r-2 border-amber-400/70 rounded-tr-3xl pointer-events-none z-10" />
          </div>
        </div>
      </div>
    </section>
  );
}
