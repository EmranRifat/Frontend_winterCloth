"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, Printer } from "lucide-react";
import { Order } from "@/types/order";
import { orderService } from "@/services/orderService";
import { useI18n } from "@/i18n/I18nProvider";

export default function OrderSuccessView() {
  const { dict, localePath } = useI18n();
  const s = dict.checkout.success;

  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrder() {
      if (orderId) {
        const found = await orderService.getOrder(orderId);
        setOrder(found);
      }
      setLoading(false);
    }
    loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900" />
      </div>
    );
  }

  const orderNumber = order ? order.orderNumber : orderId || "NP-2026-ARCTIC";
  const trackingNumber = order ? order.trackingNumber : "EXP-GLACIER-889104192";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-700">
            {s.eyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-950">
            {s.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
            {s.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 py-4 px-6 bg-slate-50 rounded-2xl border border-slate-200 max-w-xl mx-auto text-xs font-mono">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">
              {s.orderRef}
            </span>
            <strong className="text-slate-900 font-bold">{orderNumber}</strong>
          </div>
          <span className="text-slate-300">|</span>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">
              {s.trackingNum}
            </span>
            <strong className="text-sky-700 font-bold">{trackingNumber}</strong>
          </div>
          <span className="text-slate-300">|</span>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">
              {s.service}
            </span>
            <strong className="text-slate-900">{s.serviceName}</strong>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 max-w-2xl mx-auto">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-6 text-left">
            {s.milestones}
          </h3>
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center mx-auto font-bold text-[11px]">
                ✓
              </div>
              <p className="font-bold text-slate-900 text-[11px]">{s.step1}</p>
              <p className="text-[10px] text-slate-400">{s.step1Sub}</p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center mx-auto font-bold text-[11px] animate-pulse">
                2
              </div>
              <p className="font-bold text-sky-700 text-[11px]">{s.step2}</p>
              <p className="text-[10px] text-slate-400">{s.step2Sub}</p>
            </div>
            <div className="space-y-2 opacity-40">
              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mx-auto font-bold text-[11px]">
                3
              </div>
              <p className="font-bold text-slate-700 text-[11px]">{s.step3}</p>
              <p className="text-[10px] text-slate-400">{s.step3Sub}</p>
            </div>
            <div className="space-y-2 opacity-40">
              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mx-auto font-bold text-[11px]">
                4
              </div>
              <p className="font-bold text-slate-700 text-[11px]">{s.step4}</p>
              <p className="text-[10px] text-slate-400">{s.step4Sub}</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <Printer className="w-4 h-4" />
            <span>{s.printInvoice}</span>
          </button>
          <Link
            href={localePath("/shop")}
            className="w-full sm:w-auto px-8 py-3 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition"
          >
            <span>{s.exploreMore}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
