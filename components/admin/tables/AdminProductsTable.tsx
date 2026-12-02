"use client";

import React from "react";
import { CheckCircle2, Clock, RefreshCw, Trash2 } from "lucide-react";
import { formatMoney } from "@/data/mockAdminData";
import { useI18n } from "@/i18n/I18nProvider";
import type { Product, ProductStatus } from "@/types/product";

export const PRODUCT_STATUS_BADGE: Record<
  ProductStatus,
  { label: string; className: string; dot: string }
> = {
  pending: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  active: {
    label: "Active",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
};

export const FALLBACK_PRODUCT_IMG =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80";

interface AdminProductsTableProps {
  products: Product[];
  loading: boolean;
  hasAnyProducts: boolean;
  busyId: string | null;
  onRowClick: (product: Product) => void;
  onStatusUpdate: (product: Product, nextStatus: ProductStatus) => void;
  onDelete: (product: Product) => void;
}

export default function AdminProductsTable({
  products,
  loading,
  hasAnyProducts,
  busyId,
  onRowClick,
  onStatusUpdate,
  onDelete,
}: AdminProductsTableProps) {
  const { dict } = useI18n();
  const a = dict.admin;

  return (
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
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">{a.colAction}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading && !hasAnyProducts ? (
              <tr className="bg-white">
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center font-mono text-gray-500"
                >
                  <div className="inline-flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin text-gray-400" />
                    <span>Loading products from database...</span>
                  </div>
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr className="bg-white">
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center font-mono text-gray-500"
                >
                  {a.noProductsMatch}
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const totalStock = product.variants.reduce(
                  (sum, v) => sum + v.stock,
                  0
                );
                const prodStatus: ProductStatus = product.status ?? "active";
                const statusStyle = PRODUCT_STATUS_BADGE[prodStatus];
                const isBusy = busyId === product.id;
                const nextToggleStatus: ProductStatus =
                  prodStatus === "active" ? "pending" : "active";

                return (
                  <tr
                    key={product.id}
                    onClick={() => onRowClick(product)}
                    title="Click row to view product details"
                    className="cursor-pointer transition odd:bg-white even:bg-gray-50/50 hover:bg-slate-100/80"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={product.thumbnail || FALLBACK_PRODUCT_IMG}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMG;
                            }}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900">
                            {product.name}
                          </p>
                          <p className="max-w-56 truncate font-mono text-[10px] text-gray-500">
                            ID #{product.id}
                            {product.description
                              ? ` · ${product.description}`
                              : ""}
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

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${statusStyle.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                        />
                        {statusStyle.label}
                      </span>
                    </td>

                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            onStatusUpdate(product, nextToggleStatus)
                          }
                          title={
                            prodStatus === "active"
                              ? "Set status to Pending"
                              : "Approve & set Active"
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition disabled:opacity-50 cursor-pointer ${
                            prodStatus === "active"
                              ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {prodStatus === "active" ? (
                            <>
                              <Clock className="h-3 w-3" />
                              <span>Set Pending</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Approve</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDelete(product)}
                          title="Delete product"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
