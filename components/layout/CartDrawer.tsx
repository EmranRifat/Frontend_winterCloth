"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Tag,
  CheckCircle,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useI18n } from "@/i18n/I18nProvider";

const FALLBACK_CART_IMG =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80";

function resolveCartImage(raw?: string): string {
  if (!raw) return FALLBACK_CART_IMG;
  const trimmed = raw.trim();
  if (!trimmed) return FALLBACK_CART_IMG;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const baseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080"
  ).replace(/\/+$/, "");
  return trimmed.startsWith("/") ? `${baseUrl}${trimmed}` : `${baseUrl}/${trimmed}`;
}

export default function CartDrawer() {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const c = dict.cart;

  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    getTotals,
  } = useCartStore();

  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const totals = getTotals();
  const FREE_SHIPPING_THRESHOLD = 250;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  const progressPercent = Math.min(
    100,
    (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.success) {
      setPromoInput("");
    }
  };

  const handleCheckoutClick = () => {
    closeCart();
    router.push(localePath("/checkout"));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-slate-900" />
              <h2 className="text-base font-serif font-bold uppercase tracking-wider text-slate-900">
                {c.expeditionBag} ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-2 -mr-2 text-slate-400 hover:text-slate-800 transition"
              aria-label={c.closeDrawer}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-slate-50 px-6 py-3 border-b border-slate-100">
            {amountToFreeShipping === 0 ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>{c.freeShippingUnlocked}</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-700">
                  <span>
                    {c.addMoreForFree}{" "}
                    <strong className="text-slate-950 font-bold">
                      ${amountToFreeShipping}
                    </strong>{" "}
                    {c.forFreeShipping}
                  </span>
                  <span className="font-mono text-slate-500">
                    {Math.round(progressPercent)}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-900 transition-all duration-500 ease-out rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-slate-100">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="font-serif text-lg font-bold text-slate-900">
                    {c.emptyTitle}
                  </p>
                  <p className="text-xs text-slate-500 max-w-xs">{c.emptyDesc}</p>
                </div>
                <button
                  onClick={() => {
                    closeCart();
                    router.push(localePath("/shop"));
                  }}
                  className="mt-2 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition"
                >
                  {c.exploreCollection}
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="py-4 flex gap-4">
                  <div className="relative w-20 h-24 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0 border border-slate-100">
                    <Image
                      src={resolveCartImage(item.image)}
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <Link
                          href={localePath(`/shop/${item.slug}`)}
                          onClick={closeCart}
                          className="text-sm font-semibold text-slate-900 hover:text-sky-600 line-clamp-1 transition"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-slate-400 hover:text-red-500 transition p-1"
                          aria-label={`${dict.common.remove} ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                        <span className="font-medium bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                          {dict.common.size}: {item.selectedSize}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-slate-300"
                            style={{ backgroundColor: item.selectedColor.hex }}
                          />
                          {item.selectedColor.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 text-slate-600 hover:bg-slate-100 transition"
                          aria-label={c.decreaseQty}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-mono font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1.5 text-slate-600 hover:bg-slate-100 transition disabled:opacity-30"
                          aria-label={c.increaseQty}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-bold text-slate-900">
                        ${item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
              <form onSubmit={handleApplyPromo} className="space-y-1.5">
                {appliedPromo ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-2 rounded-lg">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      {c.promoApplied} <strong>{appliedPromo.code}</strong> (-
                      {appliedPromo.discountPercentage}%)
                    </span>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="text-xs underline text-emerald-700 hover:text-red-600"
                    >
                      {dict.common.remove}
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={c.promoPlaceholder}
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 uppercase placeholder:normal-case font-mono"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-lg transition"
                    >
                      {dict.common.apply}
                    </button>
                  </div>
                )}
                {promoFeedback && !appliedPromo && (
                  <p
                    className={`text-[11px] ${
                      promoFeedback.success ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {promoFeedback.message}
                  </p>
                )}
              </form>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>{c.subtotal}</span>
                  <span className="font-mono text-slate-900 font-medium">
                    ${totals.subtotal}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>{c.discount}</span>
                    <span className="font-mono font-medium">-${totals.discount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{c.expressCourier}</span>
                  <span className="font-mono text-slate-900 font-medium">
                    {totals.shipping === 0 ? dict.common.free : `$${totals.shipping}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{c.estimatedTax}</span>
                  <span className="font-mono text-slate-900 font-medium">
                    ${totals.tax}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold text-slate-950">
                  <span>{c.estimatedTotal}</span>
                  <span className="font-mono text-base">${totals.total}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleCheckoutClick}
                  className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 shadow-lg transition active:scale-[0.99]"
                >
                  <span>{c.proceedToCheckout}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  href={localePath("/cart")}
                  onClick={closeCart}
                  className="w-full py-2.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded-xl text-xs uppercase font-semibold tracking-wider flex items-center justify-center transition"
                >
                  {c.viewFullCart}
                </Link>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>{c.encryptedGuarantee}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
