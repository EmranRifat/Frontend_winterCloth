"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import {
  AlertCircle,
  Banknote,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  useDeleteOrderData,
  useGetOrdersData,
  useUpdateOrderStatusData,
  type AdminOrderStatus,
  type BackendOrderItem,
} from "@/hooks/useOrders";
import { formatMoney } from "@/data/mockAdminData";
import { useI18n } from "@/i18n/I18nProvider";

const STATUS_BADGE_CLASS: Record<AdminOrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-indigo-50 text-indigo-700 border-indigo-200",
  shipped: "bg-sky-50 text-sky-700 border-sky-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const STATUS_FILTERS: Array<"all" | AdminOrderStatus> = [
  "all",
  "pending",
  "processing",
  "shipped",
  "completed",
  "delivered",
  "cancelled",
];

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

const FALLBACK_ORDER_IMG =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80";

function resolveOrderImage(raw?: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const baseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080"
  ).replace(/\/+$/, "");
  return trimmed.startsWith("/") ? `${baseUrl}${trimmed}` : `${baseUrl}/${trimmed}`;
}

function formatDate(raw: string): string {
  if (!raw) return "—";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return raw;
  return dt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminOrdersView() {
  const { dict } = useI18n();
  const o = dict.admin.orders;

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminOrderStatus>(
    "all"
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const {
    data: ordersResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetOrdersData(undefined, {
    q: debouncedSearch || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    page,
    limit,
  });

  const { mutateAsync: updateOrderStatus } = useUpdateOrderStatusData();
  const { mutateAsync: deleteOrder } = useDeleteOrderData();

  const orders = useMemo<BackendOrderItem[]>(
    () => ordersResponse?.orders_data ?? [],
    [ordersResponse]
  );
  const total = ordersResponse?.total ?? 0;
  const totalPages = ordersResponse?.total_pages ?? 1;
  const error =
    ordersResponse?.status === "failed" ? ordersResponse.message : null;

  const selectedOrder = useMemo(
    () => orders.find((item) => item.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  useEffect(() => {
    if (!selectedOrderId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOrderId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrderId]);

  const statusLabels: Record<"all" | AdminOrderStatus, string> = {
    all: o.all,
    pending: "Pending",
    processing: o.processing,
    shipped: o.shipped,
    completed: "Completed",
    delivered: o.delivered,
    cancelled: o.cancelled,
  };

  const handleStatusChange = async (
    order: BackendOrderItem,
    nextStatus: AdminOrderStatus
  ) => {
    setBusyId(order.id);
    try {
      const res = await updateOrderStatus({ id: order.id, nextStatus });
      if (res.status === "success") {
        toast.success(`Order ${order.order_id} updated to ${nextStatus}.`);
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update order status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteOrder = async (order: BackendOrderItem) => {
    const confirmed = window.confirm(
      `Delete order ${order.order_id} (${order.customer_name})? This cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(order.id);
    try {
      const res = await deleteOrder(order.id);
      if (res.status === "success") {
        toast.success(`Order ${order.order_id} deleted.`);
        if (selectedOrderId === order.id) setSelectedOrderId(null);
        if (orders.length === 1 && page > 1) {
          setPage((prev) => prev - 1);
        }
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete order."
      );
    } finally {
      setBusyId(null);
    }
  };

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(total, (page - 1) * limit + orders.length);
  const pageButtons = buildPageNumbers(page, totalPages);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
            {o.eyebrow}
          </span>
          <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {o.title} ({total})
          </h1>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-700 shadow-xs transition hover:bg-gray-100 disabled:opacity-50 sm:self-auto cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-mono font-bold underline underline-offset-2 hover:text-rose-950 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-xs lg:flex-row lg:items-center">
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order ID, customer, phone..."
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-gray-400 focus:bg-white focus:ring-1 focus:ring-gray-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">
            {o.statusLabel}
          </span>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as (typeof STATUS_FILTERS)[number]);
              setPage(1);
            }}
            className="min-w-32 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs font-medium text-gray-700 outline-none transition cursor-pointer hover:bg-gray-100 focus:border-gray-400 focus:ring-1 focus:ring-gray-200"
          >
            {STATUS_FILTERS.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </div>
      </div>


      {/* Single Orders Table with Backend Pagination */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3">{o.colOrder}</th>
                <th className="px-5 py-3">{o.colCustomer}</th>
                <th className="px-5 py-3">Payment / Date</th>
                <th className="px-5 py-3">{o.colTotal}</th>
                <th className="px-5 py-3">{o.colStatus}</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody className={`divide-y divide-gray-100 transition-opacity ${isFetching && orders.length > 0 ? "opacity-60" : ""
              }`}>
              {isLoading && orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500">
                    {o.empty}
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const isBusy = busyId === order.id;
                  const location = [order.city, order.country]
                    .filter(Boolean)
                    .join(", ");

                  const itemSummary = order.items.length > 0
                    ? order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")
                    : `Order #${order.id}`;

                  const primaryItemImage = resolveOrderImage(
                    order.items[0]?.image
                  );
                  const extraItemsCount = Math.max(0, order.items.length - 1);

                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className="cursor-pointer transition-colors hover:bg-gray-50"
                    >
                      {/* Order */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                            {primaryItemImage ? (
                              <Image
                                src={primaryItemImage}
                                alt={order.items[0]?.name || order.order_id}
                                fill
                                sizes="40px"
                                unoptimized
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_ORDER_IMG;
                                }}
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-gray-400">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                            {extraItemsCount > 0 && (
                              <span className="absolute bottom-0 right-0 rounded bg-gray-900 px-1 text-[9px] text-white">
                                +{extraItemsCount}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900">
                              {order.order_id}
                            </p>
                            <p className="mt-1 max-w-48 truncate text-[10px] text-gray-500">
                              {itemSummary}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="px-5 py-3">
                        <p className="font-semibold text-gray-800">
                          {order.customer_name}
                        </p>
                        <p className="mt-1 text-[11px] text-gray-500">
                          {order.phone || order.email || location || "—"}
                        </p>
                      </td>

                      {/* Payment / Date */}
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1 rounded border border-gray-200 bg-gray-50 px-2 py-1 text-[10px] font-medium uppercase text-gray-600">
                          <Banknote className="h-3 w-3 text-emerald-600" />
                          {order.payment_method || "cod"}
                        </span>
                        <p className="mt-1.5 text-[10px] text-gray-500">
                          {formatDate(order.created_at)}
                        </p>
                      </td>

                      {/* Total */}
                      <td className="whitespace-nowrap px-5 py-3">
                        <span className="font-semibold text-gray-900">
                          {formatMoney(order.total_amount)}
                        </span>
                      </td>

                      {/* Status */}
                      <td
                        className="px-5 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          aria-label={`Order ${order.order_id} status`}
                          disabled={isBusy}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(
                              order,
                              e.target.value as AdminOrderStatus
                            )
                          }
                          className={`max-w-32 rounded-md border px-2 py-1 text-[10px] font-semibold uppercase outline-none cursor-pointer disabled:opacity-50 ${STATUS_BADGE_CLASS[order.status]
                            }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">{o.processing}</option>
                          <option value="shipped">{o.shipped}</option>
                          <option value="completed">Completed</option>
                          <option value="delivered">{o.delivered}</option>
                          <option value="cancelled">{o.cancelled}</option>
                        </select>
                      </td>

                      {/* Action */}
                      <td
                        className="px-5 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteOrder(order)}
                          title="Delete order"
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-medium text-rose-600 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 bg-gray-50/70 px-5 py-3 text-xs sm:flex-row">
          <div className="flex flex-wrap items-center gap-3 text-gray-600">
            <span className="font-mono text-[11px]">
              Showing{" "}
              <strong className="text-gray-900">
                {startItem}–{endItem}
              </strong>{" "}
              of <strong className="text-gray-900">{total}</strong> orders
            </span>

            <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-gray-500">
              <span>Rows:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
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
              onClick={() => setPage((prev) => prev - 1)}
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
                  onClick={() => setPage(item)}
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
              onClick={() => setPage((prev) => prev + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>


      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedOrderId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-xs">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {selectedOrder.order_id}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${STATUS_BADGE_CLASS[selectedOrder.status]
                    }`}
                >
                  {selectedOrder.status}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6 text-xs">
              {/* Customer & Shipping Info */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-slate-400">
                    Customer
                  </p>
                  <p className="flex items-center gap-1.5 font-bold text-slate-900">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {selectedOrder.customer_name}
                  </p>
                  {selectedOrder.email && (
                    <p className="flex items-center gap-1.5 text-slate-600">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {selectedOrder.email}
                    </p>
                  )}
                  {selectedOrder.phone && (
                    <p className="flex items-center gap-1.5 font-mono text-slate-600">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {selectedOrder.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="font-mono text-[10px] font-bold uppercase text-slate-400">
                    Shipping &amp; Payment
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-700">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {[
                        selectedOrder.address_line1,
                        selectedOrder.address_line2,
                        selectedOrder.city,
                        selectedOrder.state_or_province,
                        selectedOrder.postal_code,
                        selectedOrder.country,
                      ]
                        .filter(Boolean)
                        .join(", ") || "No shipping address recorded"}
                    </span>
                  </p>
                  <p className="font-mono text-[11px] text-slate-600">
                    Payment:{" "}
                    <strong className="uppercase text-emerald-700">
                      {selectedOrder.payment_method}
                    </strong>
                    {selectedOrder.tracking_number
                      ? ` · ${selectedOrder.tracking_number}`
                      : ""}
                  </p>
                </div>
              </div>

              {/* Ordered Items */}
              {selectedOrder.items.length > 0 && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-slate-400">
                    <Package className="h-3.5 w-3.5" />
                    Ordered Items ({selectedOrder.items.length})
                  </p>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {selectedOrder.items.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className="flex items-center justify-between gap-3 p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {resolveOrderImage(item.image) && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={resolveOrderImage(item.image)}
                              alt={item.name}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_ORDER_IMG;
                              }}
                              className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {item.name}
                            </p>
                            <p className="font-mono text-[10px] text-slate-500">
                              Size: {item.selectedSize} · Qty: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-900">
                          {formatMoney(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatMoney(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.shipping_fee > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span>{formatMoney(selectedOrder.shipping_fee)}</span>
                  </div>
                )}
                {selectedOrder.tax > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Tax</span>
                    <span>{formatMoney(selectedOrder.tax)}</span>
                  </div>
                )}
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{formatMoney(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-black text-slate-950">
                  <span>Total</span>
                  <span>{formatMoney(selectedOrder.total_amount)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                disabled={busyId === selectedOrder.id}
                onClick={() => handleDeleteOrder(selectedOrder)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Order</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
