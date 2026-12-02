"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { Product } from "@/types/product";
import { useProducts } from "@/hooks/useProducts";
import ProductGrid from "@/components/products/ProductGrid";
import QuickViewModal from "@/components/products/QuickViewModal";
import { useI18n } from "@/i18n/I18nProvider";

interface FeaturedSectionProps {
  products: Product[];
}

export default function FeaturedSection({ products }: FeaturedSectionProps) {
  const { dict, localePath } = useI18n();
  const [activeTab, setActiveTab] = useState<"all" | "subzero" | "knitwear" | "new">("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const { products: dynamicProducts, loading } = useProducts({
    initialProducts: products,
    fallbackProducts: products,
  });

  const sourceProducts = dynamicProducts.length > 0 ? dynamicProducts : products;

  const filteredProducts = sourceProducts.filter((p) => {
    if (activeTab === "subzero") return p.category === "parkas-down";
    if (activeTab === "knitwear") return p.category === "knitwear-cashmere";
    if (activeTab === "new") return p.isNewArrival;
    return true;
  });

  return (
    <section className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-sky-700">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>{dict.home.featured.eyebrow}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-950 uppercase tracking-tight mt-1">
              {dict.home.featured.title}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                activeTab === "all"
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {dict.home.featured.tabAll}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("subzero")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                activeTab === "subzero"
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {dict.home.featured.tabSubzero}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("knitwear")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                activeTab === "knitwear"
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {dict.home.featured.tabKnitwear}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("new")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                activeTab === "new"
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {dict.home.featured.tabNew}
            </button>
          </div>
        </div>

        <ProductGrid
          products={filteredProducts}
          isLoading={loading && sourceProducts.length === 0}
          onQuickView={(prod) => setQuickViewProduct(prod)}
        />

        <div className="mt-14 text-center">
          <Link
            href={localePath("/shop")}
            className="inline-flex items-center gap-2 px-8 py-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-xl transition active:scale-95"
          >
            <span>{dict.home.featured.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}
