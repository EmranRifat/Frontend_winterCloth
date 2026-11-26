"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search, ExternalLink } from "lucide-react";
import { useAdminProductStore } from "@/store/useAdminProductStore";
import { formatMoney } from "@/data/mockAdminData";
import { useI18n } from "@/i18n/I18nProvider";

export default function AdminProductsView() {
  const { dict, localePath } = useI18n();
  const a = dict.admin;
  const products = useAdminProductStore((state) => state.products);
  const [searchQuery, setSearchQuery] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] =
    useState<string>("all");

  const filteredProducts = products.filter((prod) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      prod.name.toLowerCase().includes(query) ||
      prod.sku.toLowerCase().includes(query) ||
      prod.categoryName.toLowerCase().includes(query);
    const matchesCat =
      productCategoryFilter === "all" ||
      prod.category === productCategoryFilter ||
      prod.gender === productCategoryFilter;
    return matchesSearch && matchesCat;
  });

  const filterLabels: Record<string, string> = {
    all: dict.common.all,
    men: dict.common.men,
    women: dict.common.women,
    kids: dict.common.kids,
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
            {a.inventoryControl}
          </span>
          <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {a.productCatalog} ({filteredProducts.length})
          </h1>
        </div>

        <Link
          href={localePath("/admin/products/add")}
          className="flex items-center justify-center gap-1.5 self-start rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-gray-800 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>{a.addNewProduct}</span>
        </Link>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={a.searchProductsPlaceholder}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 font-mono text-xs text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-900"
          />
        </div>

        <div className="flex items-center gap-2 self-stretch overflow-x-auto sm:self-auto">
          <span className="font-mono text-xs text-gray-500">
            {a.filterLabel}
          </span>
          {["all", "men", "women", "kids"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setProductCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition ${
                productCategoryFilter === cat
                  ? "bg-gray-900 font-bold text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
              }`}
            >
              {filterLabels[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-100 font-mono text-[11px] uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3.5">{a.colProduct}</th>
                <th className="px-4 py-3.5">{a.colSku}</th>
                <th className="px-4 py-3.5">{a.colCategory}</th>
                <th className="px-4 py-3.5">{a.colPrice}</th>
                <th className="px-4 py-3.5">{a.colStock}</th>
                <th className="px-4 py-3.5 text-right">{a.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr className="bg-white">
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center font-mono text-gray-500"
                  >
                    {a.noProductsMatch}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const totalStock = product.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0
                  );

                  return (
                    <tr
                      key={product.id}
                      className="transition odd:bg-white even:bg-gray-50/50 hover:bg-gray-100/60"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              fill
                              unoptimized
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {product.name}
                            </p>
                            <p className="font-mono text-[10px] uppercase text-gray-500">
                              {product.gender} · {product.temperatureRating}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-gray-700">
                        {product.sku}
                      </td>
                      <td className="px-4 py-3.5 text-gray-700">
                        {product.categoryName}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-gray-900">
                        {formatMoney(product.price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                            product.inStock && totalStock > 0
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-rose-200 bg-rose-50 text-rose-700"
                          }`}
                        >
                          {product.inStock && totalStock > 0
                            ? `${totalStock} ${dict.common.inStock}`
                            : dict.common.outOfStock}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={localePath(`/shop/${product.slug}`)}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-gray-700 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-950"
                        >
                          <span>{dict.common.view}</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
