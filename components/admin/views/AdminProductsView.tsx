"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  Plus,
  Search,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Trash2,
  X,
  Package,
  Tag,
  Layers,
  ImageIcon,
} from "lucide-react";
import { useGetProductsData } from "@/hooks/useProducts";
import { deleteProductApi, updateProductStatusApi } from "@/lib/productApi";
import { formatMoney } from "@/data/mockAdminData";
import { useI18n } from "@/i18n/I18nProvider";
import AdminProductsTable, {
  FALLBACK_PRODUCT_IMG,
  PRODUCT_STATUS_BADGE,
} from "@/components/admin/tables/AdminProductsTable";
import type { Product, ProductStatus } from "@/types/product";

export default function AdminProductsView() {
  const { dict, localePath } = useI18n();
  const a = dict.admin;

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProductStatus>(
    "all"
  );
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Debounce search input before hitting backend ?q=...
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch paginated products directly from backend GET /api/product?q=&status=&page=&limit=
  const {
    data: productsResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetProductsData(undefined, {
    q: debouncedSearch || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    page,
    limit,
  });

  const error =
    productsResponse?.status === "failed" ? productsResponse.message : null;
  const products = useMemo(
    () => productsResponse?.products_data ?? [],
    [productsResponse]
  );
  const total = productsResponse?.total ?? 0;
  const totalPages = productsResponse?.total_pages ?? 1;

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  // Close details modal on Escape
  useEffect(() => {
    if (!selectedProductId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProductId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProductId]);

  const handleStatusFilterChange = (next: "all" | ProductStatus) => {
    setStatusFilter(next);
    setPage(1);
  };

  const handleLimitChange = (nextLimit: number) => {
    setLimit(nextLimit);
    setPage(1);
  };

  const handleStatusUpdate = async (
    product: Product,
    nextStatus: ProductStatus
  ) => {
    setActionError(null);
    setBusyId(product.id);
    try {
      await updateProductStatusApi(product.id, nextStatus);
      await refetch();
      toast.success(`"${product.name}" status updated to ${nextStatus}.`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to update product status.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}" (ID #${product.id})? This cannot be undone.`
    );
    if (!confirmed) return;

    setActionError(null);
    setBusyId(product.id);
    try {
      await deleteProductApi(product.id);
      if (selectedProductId === product.id) {
        setSelectedProductId(null);
      }
      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await refetch();
      }
      toast.success(`"${product.name}" deleted successfully.`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete product.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
            {a.inventoryControl}
          </span>
          <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {a.productCatalog} ({total})
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-700 shadow-xs transition hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>

          <Link
            href={localePath("/admin/products/add")}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            <span>{a.addNewProduct}</span>
          </Link>
        </div>
      </div>

      {(error || actionError) && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{actionError || error}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              refetch();
            }}
            className="font-mono font-bold underline underline-offset-2 hover:text-rose-950 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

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
          <span className="font-mono text-xs text-gray-500">Status:</span>
          {(
            [
              { key: "all", label: dict.common.all },
              { key: "pending", label: "Pending" },
              { key: "active", label: "Active" },
              { key: "rejected", label: "Rejected" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleStatusFilterChange(tab.key)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-gray-900 font-bold text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AdminProductsTable
        products={products}
        loading={isLoading}
        isFetching={isFetching}
        busyId={busyId}
        page={page}
        limit={limit}
        total={total}
        totalPages={totalPages}
        onPageChange={(nextPage) => setPage(nextPage)}
        onLimitChange={handleLimitChange}
        onRowClick={(product) => setSelectedProductId(product.id)}
        onStatusUpdate={handleStatusUpdate}
        onDelete={handleDeleteProduct}
      />

      {/* Product Details Modal */}
      {selectedProduct &&
        (() => {
          const modalStatus: ProductStatus = selectedProduct.status ?? "active";
          const modalStatusStyle = PRODUCT_STATUS_BADGE[modalStatus];
          const modalStock = selectedProduct.variants.reduce(
            (sum, v) => sum + v.stock,
            0
          );
          const isModalBusy = busyId === selectedProduct.id;

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-details-title"
              onClick={() => setSelectedProductId(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold uppercase text-slate-400">
                      Product #{selectedProduct.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${modalStatusStyle.className}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${modalStatusStyle.dot}`}
                      />
                      {modalStatusStyle.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProductId(null)}
                    aria-label="Close modal"
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-6 p-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-5">
                    <div className="sm:col-span-2">
                      <div className="aspect-square w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selectedProduct.thumbnail || FALLBACK_PRODUCT_IMG}
                          alt={selectedProduct.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMG;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-4 sm:col-span-3">
                      <div>
                        <h2
                          id="product-details-title"
                          className="text-xl font-bold text-slate-950"
                        >
                          {selectedProduct.name}
                        </h2>
                        <p className="mt-1 font-mono text-2xl font-black text-slate-900">
                          {formatMoney(selectedProduct.price)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                            <Tag className="h-3 w-3" /> SKU
                          </span>
                          <p className="mt-1 font-mono font-bold text-slate-800">
                            {selectedProduct.sku}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                            <Layers className="h-3 w-3" /> Category
                          </span>
                          <p className="mt-1 font-semibold text-slate-800">
                            {selectedProduct.categoryName}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                            <Package className="h-3 w-3" /> Stock
                          </span>
                          <p className="mt-1 font-mono font-bold text-slate-800">
                            {modalStock} units (
                            {selectedProduct.inStock && modalStock > 0
                              ? dict.common.inStock
                              : dict.common.outOfStock}
                            )
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400">
                            <ImageIcon className="h-3 w-3" /> Image Source
                          </span>
                          <a
                            href={selectedProduct.thumbnail}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 block truncate font-mono text-[11px] text-sky-700 underline underline-offset-2 hover:text-sky-900"
                          >
                            Open image
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Description
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {selectedProduct.description || "No description provided."}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Update Status
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {(
                        ["pending", "active", "rejected"] as ProductStatus[]
                      ).map((statusOption) => {
                        const isCurrent = modalStatus === statusOption;
                        const optStyle = PRODUCT_STATUS_BADGE[statusOption];
                        return (
                          <button
                            key={statusOption}
                            type="button"
                            disabled={isModalBusy || isCurrent}
                            onClick={() =>
                              handleStatusUpdate(selectedProduct, statusOption)
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-bold uppercase transition disabled:cursor-default cursor-pointer ${
                              isCurrent
                                ? `${optStyle.className} ring-2 ring-slate-900/15`
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${optStyle.dot}`}
                            />
                            <span>{optStyle.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                  <button
                    type="button"
                    disabled={isModalBusy}
                    onClick={() => handleDeleteProduct(selectedProduct)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Product</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <Link
                      href={localePath(`/shop/${selectedProduct.slug}`)}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      <span>{dict.common.view}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedProductId(null)}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
