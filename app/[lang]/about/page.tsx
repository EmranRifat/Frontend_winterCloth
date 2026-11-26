import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Scissors,
  Truck,
  RefreshCw,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Award,
} from "lucide-react";
import { defaultLocale, hasLocale, localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const dict = await getDictionary(locale);
  return {
    title: dict.metadata.aboutTitle,
    description: dict.metadata.aboutDescription,
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = hasLocale(lang) ? lang : defaultLocale;
  const dict = await getDictionary(locale);
  const a = dict.about;

  const stats = [
    { value: a.stat1Value, label: a.stat1Label },
    { value: a.stat2Value, label: a.stat2Label },
    { value: a.stat3Value, label: a.stat3Label },
    { value: a.stat4Value, label: a.stat4Label },
  ];

  const pillars = [
    {
      num: "01",
      title: a.pillar1Title,
      desc: a.pillar1Desc,
      icon: Sparkles,
    },
    {
      num: "02",
      title: a.pillar2Title,
      desc: a.pillar2Desc,
      icon: Scissors,
    },
    {
      num: "03",
      title: a.pillar3Title,
      desc: a.pillar3Desc,
      icon: Truck,
    },
    {
      num: "04",
      title: a.pillar4Title,
      desc: a.pillar4Desc,
      icon: RefreshCw,
    },
  ];

  const hubs = [
    { title: a.hub1Title, addr: a.hub1Addr, sub: a.hub1Sub },
    { title: a.hub2Title, addr: a.hub2Addr, sub: a.hub2Sub },
    { title: a.hub3Title, addr: a.hub3Addr, sub: a.hub3Sub },
  ];

  return (
    <div className="bg-[#FAFAF9] min-h-screen text-slate-900">
      {/* 1. Editorial Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        {/* Background photography + subtle warm glow */}
        <Image
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000&auto=format&fit=crop"
          alt="Premium Corner Studio Collection"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/70 to-slate-950" />
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-amber-500/15 blur-[130px]" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 sm:pt-28 sm:pb-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-slate-900/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-400 backdrop-blur-md">
            <Award className="h-3.5 w-3.5" />
            <span>{a.badge}</span>
          </div>

          <h1 className="mt-6 font-serif text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
            {a.heroTitle}{" "}
            <span className="text-amber-400 block sm:inline">
              {a.heroTitleAccent}
            </span>
          </h1>

          <p className="mt-5 mx-auto max-w-2xl text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            {a.heroDesc}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={localizePath(locale, "/shop")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-slate-950 shadow-lg shadow-amber-500/15 transition hover:bg-amber-300"
            >
              <span>{a.heroCtaPrimary}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={localizePath(locale, "/contact")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition hover:border-amber-400/50 hover:bg-slate-800"
            >
              <span>{a.heroCtaSecondary}</span>
            </Link>
          </div>

          {/* Stats Strip */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-800/90 pt-10">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-800/80 bg-slate-900/60 px-4 py-5 backdrop-blur-sm"
              >
                <p className="font-mono text-2xl sm:text-3xl font-black text-amber-400">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Brand Story & Layered Visual Collage */}
      <section
        id="craftsmanship"
        className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Visual Collage */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/5] w-full max-w-lg mx-auto lg:mx-0 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 bg-slate-900">
              <Image
                src="/assets/banner_img.jpeg"
                alt="Premium Corner Winter Outerwear"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            </div>

            {/* Overlapping Secondary Detail Card */}
            <div className="hidden sm:block absolute -bottom-6 right-2 lg:-right-4 w-48 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-[#FAFAF9] shadow-xl bg-slate-900">
              <Image
                src="/assets/banner2_img.jpeg"
                alt="Fabric and Tailoring Detail"
                fill
                sizes="192px"
                className="object-cover"
              />
            </div>

            {/* Floating Signature Badge */}
            <div className="absolute top-5 left-5 rounded-2xl border border-white/20 bg-slate-950/85 px-4 py-3 text-white backdrop-blur-md shadow-lg">
              <p className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                {a.floatingBadgeTitle}
              </p>
              <p className="text-xs font-semibold text-white mt-0.5">
                {a.floatingBadgeSub}
              </p>
            </div>
          </div>

          {/* Right Story Content */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.2em] text-amber-600">
              <span className="h-px w-6 bg-amber-500" />
              <span>{a.genesisEyebrow}</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-950 tracking-tight leading-tight">
              {a.genesisTitle}
            </h2>

            <p className="text-sm text-slate-600 leading-relaxed">
              {a.genesisP1}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              {a.genesisP2}
            </p>

            <ul className="space-y-3 pt-2">
              {[a.storyBullet1, a.storyBullet2, a.storyBullet3].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-xs sm:text-sm font-medium text-slate-800"
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-amber-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Four Brand Value Pillars */}
      <section
        id="sustainability"
        className="py-20 lg:py-24 bg-white border-y border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-amber-600">
              {a.stewardshipEyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              {a.stewardshipTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {a.stewardshipDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.num}
                  className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-[#FAFAF9] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/70 hover:bg-white hover:shadow-xl"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-amber-400 shadow-sm transition group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-300 group-hover:text-amber-500 transition">
                        {pillar.num}
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-slate-950">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Showrooms & Studios */}
      <section
        id="expeditions"
        className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-amber-600">
              {a.outpostsEyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              {a.outpostsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">{a.outpostsDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {hubs.map((hub) => (
            <div
              key={hub.title}
              className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition-all duration-300 hover:border-slate-900 hover:shadow-lg space-y-4"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 group-hover:bg-slate-950 group-hover:text-amber-400 transition-colors">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif text-base font-bold text-slate-950">
                  {hub.title}
                </h3>
                <p className="text-xs font-medium text-slate-700">{hub.addr}</p>
                <p className="text-[11px] text-slate-500 pt-1">{hub.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 5. Closing CTA Card */}
        <div
          id="warranty"
          className="mt-16 relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-2xl"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-slate-700/30 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-slate-900 px-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{a.ctaEyebrow}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-black tracking-tight text-white">
              {a.ctaTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {a.ctaDesc}
            </p>
            <div className="pt-3">
              <Link
                href={localizePath(locale, "/shop")}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-8 py-4 text-xs font-bold uppercase tracking-widest text-slate-950 shadow-xl transition hover:bg-amber-300"
              >
                <span>{a.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
