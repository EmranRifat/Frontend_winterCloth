"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/store/useWishlistStore";
import ProductCard from "@/components/products/ProductCard";
import QuickViewModal from "@/components/products/QuickViewModal";
import { Product } from "@/types/product";
import { useI18n } from "@/i18n/I18nProvider";

export default function WishlistPage() {
  const { dict, localePath } = useI18n();
  const w = dict.wishlist;
  const { items, clearWishlist } = useWishlistStore();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 min-h-[70vh]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-6 border-b border-slate-200/80 gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
            {w.eyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-black uppercase tracking-tight text-slate-950 mt-1">
            {w.title} ({items.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">{w.subtitle}</p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="text-xs text-slate-400 hover:text-rose-600 transition flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>{w.clearSaved}</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center max-w-md mx-auto border border-slate-200/80 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-bold uppercase text-slate-900">
              {w.emptyTitle}
            </h2>
            <p className="text-xs text-slate-500">{w.emptyDesc}</p>
          </div>
          <Link
            href={localePath("/shop")}
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-950 text-white rounded-xl text-xs uppercase font-bold tracking-wider hover:bg-slate-800 transition"
          >
            <span>{w.exploreCollection}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
