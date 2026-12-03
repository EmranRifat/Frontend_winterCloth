"use client";

import React from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  RefreshCw,
  Trash2,
} from "lucide-react";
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

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

function buildPageNumbers(current: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);
  return pages;
}

interface AdminProductsTableProps {
  products: Product[];
  loading: boolean;
  isFetching?: boolean;
  busyId: string | null;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: number) => void;
  onRowClick: (product: Product) => void;
  onStatusUpdate: (product: Product, nextStatus: ProductStatus) => void;
  onDelete: (product: Product) => void;
}

export default function AdminProductsTable({
  products,
  loading,
  isFetching = false,
  busyId,
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  onRowClick,
  onStatusUpdate,
  onDelete,
}: AdminProductsTableProps) {
  const { dict } = useI18n();
  const a = dict.admin;

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(total, (page - 1) * limit + products.length);
  const pageButtons = buildPageNumbers(page, totalPages);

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

          <tbody
            className={`divide-y divide-gray-100 transition-opacity ${
              isFetching && products.length > 0 ? "opacity-60" : "opacity-100"
            }`}
          >
            {loading && products.length === 0 ? (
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

      {/* Backend Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 bg-gray-50/70 px-4 py-3 text-xs sm:flex-row">
        <div className="flex flex-wrap items-center gap-3 text-gray-600">
          <span className="font-mono text-[11px]">
            Showing{" "}
            <strong className="text-gray-900">
              {startItem}–{endItem}
            </strong>{" "}
            of <strong className="text-gray-900">{total}</strong> products
          </span>

          <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-gray-500">
            <span>Rows:</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="rounded-lg border border-gray-200 bg-white px-2 py-1 font-mono text-[11px] font-semibold text-gray-800 outline-none focus:border-gray-900 cursor-pointer"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page <= 1 || isFetching}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {pageButtons.map((item, idx) =>
            item === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 font-mono text-[11px] text-gray-400"
              >
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                disabled={isFetching}
                onClick={() => onPageChange(item)}
                className={`min-w-8 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-bold transition cursor-pointer ${
                  item === page
                    ? "border-gray-900 bg-gray-900 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            disabled={page >= totalPages || isFetching}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
