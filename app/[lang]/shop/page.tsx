"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, ArrowUpDown, RefreshCw, AlertCircle } from "lucide-react";
import { Product, ProductCategory } from "@/types/product";
import { useProducts } from "@/hooks/useProducts";
import ProductGrid from "@/components/products/ProductGrid";
import ProductFilters, { FilterState } from "@/components/products/ProductFilters";
import QuickViewModal from "@/components/products/QuickViewModal";
import { useI18n } from "@/i18n/I18nProvider";

function ShopContent() {
  const { dict } = useI18n();
  const s = dict.shop;

  const searchParams = useSearchParams();
  const urlCategory = (searchParams.get("category") as ProductCategory) || "all";
  const urlSearch = searchParams.get("search") || "";
  const searchParamsKey = `${urlCategory}\0${urlSearch}`;

  const [prevSearchParamsKey, setPrevSearchParamsKey] = useState(searchParamsKey);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [filters, setFilters] = useState<FilterState & { search: string }>({
    category: urlCategory,
    gender: "all",
    maxPrice: 1500,
    inStockOnly: false,
    sortBy: "featured",
    search: urlSearch,
  });

  if (prevSearchParamsKey !== searchParamsKey) {
    setPrevSearchParamsKey(searchParamsKey);
    setFilters((prev) => ({
      ...prev,
      category: urlCategory,
      search: urlSearch,
    }));
  }

  const { products, loading, error, refetch } = useProducts({
    filters: {
      category: filters.category,
      gender: filters.gender,
      maxPrice: filters.maxPrice,
      inStockOnly: filters.inStockOnly,
      sortBy: filters.sortBy,
      search: filters.search,
    },
  });

  const handleResetFilters = () => {
    setFilters({
      category: "all",
      gender: "all",
      maxPrice: 1500,
      inStockOnly: false,
      sortBy: "featured",
      search: "",
    });
  };

  const catalogTitle = useMemo(() => {
    if (filters.search) {
      return `${s.searchResultsPrefix} "${filters.search}"`;
    }

    switch (filters.gender) {
      case "men":
        return s.menTitle;
      case "women":
        return s.womenTitle;
      case "kids":
        return s.kidsTitle;
      default:
        return s.defaultTitle;
    }
  }, [filters.gender, filters.search, s]);

  return (
    <div className="bg-slate-50 min-h-screen py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="bg-slate-800 text-white rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-lg mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              <span className="w-6 h-px bg-amber-400" />
              {s.eyebrow}
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {catalogTitle}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 font-light max-w-xl leading-relaxed">
              {s.subtitle}
            </p>
          </div>

          {/* Sort & Filter Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-600 border border-slate-700 px-3.5 py-2.5 rounded-2xl text-xs shadow-sm">
              <ArrowUpDown className="w-4 h-4 text-amber-400" />

              <label htmlFor="sort-select" className="font-semibold text-slate-200">
                {s.sortBy}
              </label>

              <select
                id="sort-select"
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    sortBy: e.target.value as typeof filters.sortBy,
                  })
                }
                className="bg-transparent font-semibold text-white focus:outline-none cursor-pointer"
              >
                <option value="featured" className="bg-slate-800 text-white">
                  {s.sortFeatured}
                </option>
                <option value="price-asc" className="bg-slate-800 text-white">
                  {s.sortPriceAsc}
                </option>
                <option value="price-desc" className="bg-slate-800 text-white">
                  {s.sortPriceDesc}
                </option>
                <option value="rating" className="bg-slate-800 text-white">
                  {s.sortRating}
                </option>
                <option value="newest" className="bg-slate-800 text-white">
                  {s.sortNewest}
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden p-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded-2xl flex items-center gap-1.5 text-xs font-semibold transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-400" />
              <span>{s.filters}</span>
            </button>
          </div>
        </div>

        {/* Active Filter Pills Bar */}
        {(filters.category !== "all" ||
          filters.gender !== "all" ||
          filters.search !== "" ||
          filters.inStockOnly ||
          filters.maxPrice < 1500) && (
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <span className="text-xs font-mono text-slate-500 uppercase">
                {s.activeFilters}
              </span>
              {filters.category !== "all" && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-900 text-white">
                  {s.categoryLabel}: {filters.category}
                  <button
                    onClick={() => setFilters({ ...filters, category: "all" })}
                    className="hover:text-sky-300 ml-1"
                  >
                    ✕
                  </button>
                </span>
              )}
              {filters.gender !== "all" && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-900 text-white">
                  {s.genderLabel}: {filters.gender}
                  <button
                    onClick={() => setFilters({ ...filters, gender: "all" })}
                    className="hover:text-sky-300 ml-1"
                  >
                    ✕
                  </button>
                </span>
              )}
              {filters.search && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-900 text-white">
                  &ldquo;{filters.search}&rdquo;
                  <button
                    onClick={() => setFilters({ ...filters, search: "" })}
                    className="hover:text-sky-300 ml-1"
                  >
                    ✕
                  </button>
                </span>
              )}
              {filters.inStockOnly && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-900 text-white">
                  {s.inStockOnly}
                  <button
                    onClick={() => setFilters({ ...filters, inStockOnly: false })}
                    className="hover:text-sky-300 ml-1"
                  >
                    ✕
                  </button>
                </span>
              )}
              <button
                onClick={handleResetFilters}
                className="text-xs text-sky-700 hover:text-sky-950 font-semibold underline underline-offset-2 ml-2"
              >
                {dict.common.clearAll}
              </button>
            </div>
          )}

        {/* Content Layout: Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="hidden lg:block lg:col-span-3 sticky top-28">
            <ProductFilters
              filters={filters}
              onChange={(updated) =>
                setFilters((prev) => ({
                  ...prev,
                  ...updated,
                  search: updated.search ?? prev.search,
                }))
              }
              onReset={handleResetFilters}
              totalResults={products.length}
            />
          </div>

          <div className="lg:col-span-9 space-y-6">
            {error && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-xs text-rose-800">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl bg-rose-700 px-3.5 py-2 font-semibold text-white hover:bg-rose-800 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            <ProductGrid
              products={products}
              isLoading={loading}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          </div>
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 p-5 overflow-y-auto ml-auto animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="font-serif font-bold uppercase text-slate-900">
                {s.filterCatalog}
              </h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ProductFilters
              filters={filters}
              onChange={(updated) => {
                setFilters((prev) => ({
                  ...prev,
                  ...updated,
                  search: updated.search ?? prev.search,
                }));
              }}
              onReset={handleResetFilters}
              totalResults={products.length}
            />
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-3 bg-slate-950 text-white rounded-xl text-xs font-bold uppercase tracking-wider"
            >
              {s.showResults.replace("{count}", String(products.length))}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900" />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
