"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Wind, Droplets, Feather, Cpu, Layers, Compass } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

const LAYER_META = [
  {
    id: "layer-1" as const,
    number: "01",
    icon: Wind,
    stat: "30,000mm",
    image:
      "https://images.unsplash.com/photo-1544923246-77307dd654cb?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "layer-2" as const,
    number: "02",
    icon: Droplets,
    stat: "< 6 RET",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "layer-3" as const,
    number: "03",
    icon: Feather,
    stat: "900+ FP",
    image:
      "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "layer-4" as const,
    number: "04",
    icon: Cpu,
    stat: "+3.8°C",
    image:
      "https://images.unsplash.com/photo-1539533018447-63fcce667823?q=80&w=1000&auto=format&fit=crop",
  },
];

export default function ThermalTechExplorer() {
  const { dict } = useI18n();
  const [activeLayerId, setActiveLayerId] =
    useState<(typeof LAYER_META)[number]["id"]>("layer-1");

  const t = dict.home.thermalTech;
  const activeMeta =
    LAYER_META.find((l) => l.id === activeLayerId) ?? LAYER_META[0];
  const activeContent = t.layers[activeMeta.id];

  return (
    <section className="py-20 lg:py-28 bg-slate-950 text-white relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mb-14">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            <Layers className="w-4 h-4" />
            <span>{t.eyebrow}</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-black uppercase tracking-tight mt-2 text-white">
            {t.title}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base font-light leading-relaxed mt-3">
            {t.description}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            {LAYER_META.map((layer) => {
              const isSelected = activeLayerId === layer.id;
              const Icon = layer.icon;
              const content = t.layers[layer.id];

              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayerId(layer.id)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-start gap-4 ${
                    isSelected
                      ? "bg-slate-900 border-sky-500/80 shadow-[0_0_25px_rgba(56,189,248,0.15)] ring-1 ring-sky-500/50"
                      : "bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80 text-slate-400 hover:text-white"
                  }`}
                >
                  <div
                    className={`p-3 rounded-xl transition ${
                      isSelected
                        ? "bg-sky-500 text-slate-950 font-bold"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-sky-400 font-bold">
                        {t.layerPrefix} {layer.number}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {layer.stat}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-white uppercase mt-0.5">
                      {content.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {content.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-6">
              <div>
                <span className="font-mono text-xs text-sky-400 font-bold tracking-widest uppercase">
                  {t.inspectingLayer} {activeMeta.number}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-black uppercase text-white mt-1">
                  {activeContent.title}
                </h3>
              </div>

              <div className="bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl self-start sm:self-auto">
                <span className="font-mono text-xl font-bold text-sky-300 block">
                  {activeMeta.stat}
                </span>
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
                  {activeContent.statLabel}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {activeContent.description}
            </p>

            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                {t.validationTitle}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                {activeContent.specs.map((spec, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative aspect-[16/7] w-full rounded-2xl overflow-hidden border border-slate-800">
              <Image
                src={activeMeta.image}
                alt={activeContent.title}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-3 left-4 flex items-center gap-2 text-xs font-mono text-slate-300">
                <Compass className="w-4 h-4 text-sky-400" />
                <span>{t.labCaption}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
