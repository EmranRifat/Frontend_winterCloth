"use client";

import React from "react";
import { SlidersHorizontal, RotateCcw, Check } from "lucide-react";
import { ProductCategory, GenderCategory } from "@/types/product";
import { useI18n } from "@/i18n/I18nProvider";

export interface FilterState {
  category: ProductCategory | "all";
  gender: GenderCategory | "all";
  maxPrice: number;
  inStockOnly: boolean;
  sortBy: "featured" | "price-asc" | "price-desc" | "rating" | "newest";
  search?: string;
}

interface ProductFiltersProps {
  filters: FilterState;
  onChange: (updated: FilterState) => void;
  onReset: () => void;
  totalResults: number;
}

export default function ProductFilters({
  filters,
  onChange,
  onReset,
  totalResults,
}: ProductFiltersProps) {
  const { dict } = useI18n();
  const s = dict.shop;
  const c = dict.common;

  const options: { id: GenderCategory | "all"; label: string }[] = [
    { id: "all", label: c.allCollections },
    { id: "men", label: c.men },
    { id: "women", label: c.women },
    { id: "kids", label: c.kids },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-800" />
          <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-slate-900">
            {s.refineCatalog}
          </h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 transition"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{c.reset}</span>
        </button>
      </div>

      <div className="text-xs text-slate-500 font-medium">
        {s.showingPrefix}{" "}
        <strong className="text-slate-900 font-bold">{totalResults}</strong>{" "}
        {s.expeditionStyles}
      </div>

      <div className="space-y-2.5">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-900 block">
          {s.collectionLabel}
        </label>
        <div className="space-y-1">
          {options.map((cat) => {
            const isSelected =
              filters.category === cat.id || filters.gender === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onChange({ ...filters, category: cat.id, gender: cat.id })
                }
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center justify-between ${
                  isSelected
                    ? "bg-slate-900 text-white font-semibold shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{cat.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-sky-400" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-900 block">
          {s.genderLabel}
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {options.map((g) => {
            const isSelected = filters.gender === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onChange({ ...filters, gender: g.id })}
                className={`px-3 py-2 rounded-xl text-xs font-medium text-center border transition ${
                  isSelected
                    ? "bg-slate-900 text-white border-slate-900 font-semibold"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <div className="flex justify-between items-center text-xs">
          <label className="font-bold uppercase tracking-wider text-slate-900">
            {s.maxPrice}
          </label>
          <span className="font-mono font-bold text-slate-900">
            ${filters.maxPrice}
          </span>
        </div>
        <input
          type="range"
          min="100"
          max="1500"
          step="50"
          value={filters.maxPrice}
          onChange={(e) =>
            onChange({ ...filters, maxPrice: Number(e.target.value) })
          }
          className="w-full accent-slate-900 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>$100</span>
          <span>$1500</span>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-700 select-none">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) =>
              onChange({ ...filters, inStockOnly: e.target.checked })
            }
            className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 accent-slate-900"
          />
          <span className="font-medium">{s.inStockReady}</span>
        </label>
      </div>
    </div>
  );
}
