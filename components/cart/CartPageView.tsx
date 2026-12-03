"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Tag,
  CheckCircle,
  Truck,
  RotateCcw,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useI18n } from "@/i18n/I18nProvider";

export default function CartPageView() {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const c = dict.cart;

  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    getTotals,
  } = useCartStore();

  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const totals = getTotals();
  const FREE_SHIPPING_THRESHOLD = 250;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  const progressPercent = Math.min(
    100,
    (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;
    const res = applyPromoCode(promoCodeInput);
    setPromoMsg(res);
    if (res.success) setPromoCodeInput("");
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-white rounded-3xl p-12 text-center max-w-xl mx-auto border border-slate-200/80 shadow-sm space-y-5">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-2xl font-black uppercase text-slate-950">
              {c.emptyPageTitle}
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              {c.emptyPageDesc}
            </p>
          </div>
          <Link
            href={localePath("/shop")}
            className="inline-block px-8 py-4 bg-slate-950 text-white rounded-xl text-xs uppercase font-bold tracking-widest hover:bg-slate-800 transition shadow-lg"
          >
            {c.exploreWinterDrop}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-10">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
          {c.eyebrow}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-950 mt-1">
          {c.yourExpeditionBag}
        </h1>
        <p className="text-xs text-slate-500 mt-1">{c.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
            {amountToFreeShipping === 0 ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>{c.freeShippingWorldwideUnlocked}</span>
              </div>
            ) : (
              <div>
                <div className="flex justify-between text-xs text-slate-700 mb-1.5">
                  <span>
                    {c.addMoreForFree}{" "}
                    <strong className="text-slate-950 font-bold">
                      ${amountToFreeShipping}
                    </strong>{" "}
                    {c.forFreeAirShipping}
                  </span>
                  <span className="font-mono text-slate-500">
                    {Math.round(progressPercent)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-900 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-5">
                  <div className="relative w-24 h-28 rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 flex-shrink-0">
                    <Image
                      src={
                        item.image?.startsWith("/")
                          ? `${(process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080").replace(/\/+$/, "")}${item.image}`
                          : item.image
                      }
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Link
                      href={localePath(`/shop/${item.slug}`)}
                      className="font-serif text-base font-bold text-slate-950 hover:text-sky-700 transition"
                    >
                      {item.name}
                    </Link>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-semibold">
                        {dict.common.size}: {item.selectedSize}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-3 h-3 rounded-full border border-slate-300"
                          style={{ backgroundColor: item.selectedColor.hex }}
                        />
                        <span>{item.selectedColor.name}</span>
                      </span>
                    </div>
                    <p className="font-mono text-xs text-slate-400">
                      {c.unitPrice} ${item.price}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto sm:gap-8 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="flex items-center border border-slate-300 rounded-xl px-2 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1.5 text-slate-600 hover:text-slate-950"
                      aria-label={c.decreaseQty}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.maxStock}
                      className="p-1.5 text-slate-600 hover:text-slate-950 disabled:opacity-30"
                      aria-label={c.increaseQty}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-base font-bold text-slate-950">
                      ${item.price * item.quantity}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-slate-400 hover:text-rose-600 transition flex items-center gap-1 mt-1 ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{dict.common.remove}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xs">
            <Link
              href={localePath("/shop")}
              className="font-bold uppercase tracking-wider text-slate-900 hover:text-sky-700 underline underline-offset-4"
            >
              {c.continueShopping}
            </Link>
            <button
              type="button"
              onClick={clearCart}
              className="text-slate-400 hover:text-rose-600 transition"
            >
              {c.emptyBag}
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <h2 className="font-serif text-lg font-bold uppercase tracking-wider text-slate-900 pb-4 border-b border-slate-100">
              {c.orderSummary}
            </h2>

            <div>
              {appliedPromo ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2.5 rounded-xl">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    {c.promoApplied} <strong>{appliedPromo.code}</strong> (-
                    {appliedPromo.discountPercentage}%)
                  </span>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="text-xs underline text-emerald-700 hover:text-rose-600"
                  >
                    {dict.common.remove}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder={c.promoPlaceholderShort}
                      className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl uppercase font-mono placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition"
                    >
                      {dict.common.apply}
                    </button>
                  </div>
                  {promoMsg && !appliedPromo && (
                    <p className="text-[11px] text-amber-600">{promoMsg.message}</p>
                  )}
                </form>
              )}
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>{c.subtotal}</span>
                <span className="font-mono text-slate-900 font-medium">
                  ${totals.subtotal}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>{c.promoDiscount}</span>
                  <span className="font-mono">-${totals.discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{c.expressCourier}</span>
                <span className="font-mono text-slate-900 font-medium">
                  {totals.shipping === 0 ? dict.common.free : `$${totals.shipping}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{c.estimatedSalesTax}</span>
                <span className="font-mono text-slate-900 font-medium">
                  ${totals.tax}
                </span>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-black text-slate-950">
                <span>{c.estimatedTotal}</span>
                <span className="font-mono text-xl">${totals.total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push(localePath("/checkout"))}
              className="w-full py-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs uppercase font-bold tracking-widest shadow-xl flex items-center justify-center gap-2 transition active:scale-[0.99]"
            >
              <span>{c.proceedToCheckout}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="space-y-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-sky-600" />
                <span>{c.reassurance1}</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-emerald-600" />
                <span>{c.reassurance2}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>{c.reassurance3}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
