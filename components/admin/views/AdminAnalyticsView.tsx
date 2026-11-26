"use client";

import React from "react";
import { TrendingUp, Users, ShieldCheck, Clock } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export default function AdminAnalyticsView() {
  const { dict } = useI18n();
  const an = dict.admin.analytics;
  const cats = dict.home.categories.items;

  const categoryPerformance = [
    { label: cats["parkas-down"].name, share: 44, revenue: "$37,600" },
    { label: cats["technical-shells"].name, share: 28, revenue: "$23,920" },
    { label: cats["knitwear-cashmere"].name, share: 15, revenue: "$12,810" },
    { label: cats["ski-snowboard"].name, share: 13, revenue: "$11,126" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-green-700">
          {an.eyebrow}
        </span>
        <h1 className="mt-1 font-serif text-2xl font-black uppercase text-slate-900 sm:text-3xl">
          {an.title}
        </h1>
        <p className="mt-1 text-xs text-slate-500">{an.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono uppercase">{an.kpi1Title}</span>
            <TrendingUp className="h-4 w-4 text-green-700" />
          </div>
          <p className="font-mono text-2xl font-black text-slate-900">4.28%</p>
          <p className="text-[11px] text-slate-500">{an.kpi1Sub}</p>
        </div>

        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono uppercase">{an.kpi2Title}</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-black text-slate-900">38.5%</p>
          <p className="text-[11px] text-slate-500">{an.kpi2Sub}</p>
        </div>

        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono uppercase">{an.kpi3Title}</span>
            <ShieldCheck className="h-4 w-4 text-green-700" />
          </div>
          <p className="font-mono text-2xl font-black text-green-700">98.6%</p>
          <p className="text-[11px] text-slate-500">{an.kpi3Sub}</p>
        </div>

        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono uppercase">{an.kpi4Title}</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="font-mono text-2xl font-black text-slate-900">4.2 hrs</p>
          <p className="text-[11px] text-slate-500">{an.kpi4Sub}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-green-200 bg-green-50/30 shadow-xs">
        <div className="border-b border-green-200 bg-green-100/70 px-6 py-4">
          <h2 className="font-serif text-base font-bold uppercase text-green-950">
            {an.categoryBreakdownTitle}
          </h2>
          <p className="text-xs text-green-800/80">{an.categoryBreakdownSub}</p>
        </div>

        <div className="space-y-4 bg-white p-6">
          {categoryPerformance.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900">{row.label}</span>
                <span className="font-mono font-semibold text-green-700">
                  {row.revenue} ({row.share}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-green-100">
                <div
                  className="h-full rounded-full bg-green-700"
                  style={{ width: `${row.share}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
