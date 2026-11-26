"use client";

import React, { useState } from "react";
import { TicketPercent, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

interface CouponItem {
  id: string;
  code: string;
  discountPercent: number;
  minOrder: number;
  usageCount: number;
  active: boolean;
}

const INITIAL_COUPONS: CouponItem[] = [
  {
    id: "cpn-1",
    code: "ARCTIC10",
    discountPercent: 10,
    minOrder: 150,
    usageCount: 148,
    active: true,
  },
  {
    id: "cpn-2",
    code: "WINTER20",
    discountPercent: 20,
    minOrder: 400,
    usageCount: 64,
    active: true,
  },
  {
    id: "cpn-3",
    code: "VIPFIRST",
    discountPercent: 15,
    minOrder: 0,
    usageCount: 92,
    active: true,
  },
];

export default function AdminCouponsView() {
  const { dict } = useI18n();
  const c = dict.admin.coupons;

  const [coupons, setCoupons] = useState<CouponItem[]>(INITIAL_COUPONS);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("10");
  const [minOrder, setMinOrder] = useState("100");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const pct = Number(discount);
    if (!cleanCode || !Number.isFinite(pct) || pct <= 0 || pct > 90) return;

    setCoupons((prev) => [
      {
        id: `cpn-${Date.now()}`,
        code: cleanCode,
        discountPercent: pct,
        minOrder: Math.max(0, Number(minOrder) || 0),
        usageCount: 0,
        active: true,
      },
      ...prev,
    ]);
    setCode("");
    setDiscount("10");
    setMinOrder("100");
  };

  const toggleActive = (id: string) => {
    setCoupons((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      )
    );
  };

  const handleDelete = (id: string) => {
    setCoupons((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-green-700">
          {c.eyebrow}
        </span>
        <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-slate-900 sm:text-3xl">
          {c.title} ({coupons.length})
        </h1>
        <p className="mt-1 text-xs text-slate-500">{c.subtitle}</p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-4"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={c.codePlaceholder}
          required
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs uppercase text-slate-900 focus:border-green-600 focus:bg-white focus:outline-none"
        />
        <input
          type="number"
          min="1"
          max="90"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
          placeholder={c.discountPlaceholder}
          required
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-green-600 focus:bg-white focus:outline-none"
        />
        <input
          type="number"
          min="0"
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          placeholder={c.minOrderPlaceholder}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-green-600 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-green-700 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-green-800"
        >
          <Plus className="h-4 w-4" />
          <span>{c.addCoupon}</span>
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-green-200 bg-green-50/30 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-green-200 bg-green-100/80 font-mono text-[11px] uppercase text-green-900">
              <tr>
                <th className="px-4 py-3.5">{c.colCode}</th>
                <th className="px-4 py-3.5">{c.colDiscount}</th>
                <th className="px-4 py-3.5">{c.colMinOrder}</th>
                <th className="px-4 py-3.5">{c.colUsage}</th>
                <th className="px-4 py-3.5">{c.colStatus}</th>
                <th className="px-4 py-3.5 text-right">{c.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-100">
              {coupons.map((item) => (
                <tr
                  key={item.id}
                  className="transition odd:bg-white even:bg-green-50/40 hover:bg-green-100/50"
                >
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-2 font-mono font-bold text-slate-900">
                      <TicketPercent className="h-4 w-4 text-green-700" />
                      {item.code}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-green-700">
                    -{item.discountPercent}%
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-700">
                    ${item.minOrder}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-600">
                    {item.usageCount} {c.uses}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleActive(item.id)}
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase transition ${
                        item.active
                          ? "border-green-300 bg-green-100 text-green-800"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.active ? c.active : c.paused}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{c.delete}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
