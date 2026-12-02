"use client";

import React from "react";
import ProductCard from "./ProductCard";
import { Product } from "@/types/product";
import { PackageSearch } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  onQuickView?: (product: Product) => void;
}

export default function ProductGrid({
  products,
  isLoading = false,
  onQuickView,
}: ProductGridProps) {
  const { dict } = useI18n();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-4 border border-slate-100 space-y-4 animate-pulse"
          >
            <div className="aspect-[4/3] bg-slate-200 rounded-xl w-full" />
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-5 bg-slate-200 rounded w-4/5" />
              <div className="h-4 bg-slate-200 rounded w-1/2" />
            </div>
            <div className="pt-2 border-t border-slate-100 flex justify-between">
              <div className="h-5 bg-slate-200 rounded w-16" />
              <div className="h-5 bg-slate-200 rounded w-12" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4 max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
          <PackageSearch className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h3 className="font-serif text-lg font-bold text-slate-900">
            {dict.shop.noMatchesTitle}
          </h3>
          <p className="text-xs text-slate-500">{dict.shop.noMatchesDesc}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
}
