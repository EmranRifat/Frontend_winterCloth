"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  Plus,
  Package,
  ArrowUpRight,
  ScrollText,
  Settings,
  ClipboardList,
} from "lucide-react";
import { formatMoney } from "@/data/mockAdminData";
import { useAdminProductStore } from "@/store/useAdminProductStore";
import { useProducts } from "@/hooks/useProducts";
import { useGetOrdersData } from "@/hooks/useOrders";
import { useI18n } from "@/i18n/I18nProvider";

const STATUS_STYLE: Record<string, { badge: string; dot: string; bar: string }> = {
  pending: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    bar: "bg-amber-400",
  },
  processing: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    bar: "bg-amber-400",
  },
  shipped: {
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
  },
  delivered: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
  completed: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
  cancelled: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    bar: "bg-rose-400",
  },
};

const REVENUE_7D = [
  { label: "Sat", amount: 9200, orders: 14 },
  { label: "Sun", amount: 11850, orders: 19 },
  { label: "Mon", amount: 8640, orders: 13 },
  { label: "Tue", amount: 14320, orders: 22 },
  { label: "Wed", amount: 12910, orders: 18 },
  { label: "Thu", amount: 16480, orders: 26 },
  { label: "Fri", amount: 12056, orders: 20 },
];

const REVENUE_30D = [
  { label: "W1", amount: 18400, orders: 29 },
  { label: "W2", amount: 21950, orders: 34 },
  { label: "W3", amount: 19820, orders: 31 },
  { label: "W4", amount: 25286, orders: 38 },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AdminOverviewView() {
  const { dict, localePath } = useI18n();
  const a = dict.admin;
  const storeProducts = useAdminProductStore((state) => state.products);
  const { allProducts: apiProducts, isLiveApi } = useProducts({
    initialProducts: storeProducts,
    fallbackProducts: storeProducts,
  });
  const { data: ordersRes } = useGetOrdersData(undefined, {
    page: 1,
    limit: 50,
  });
  const liveOrders = ordersRes?.orders_data ?? [];
  const totalOrdersCount = ordersRes?.total ?? liveOrders.length;
  const products = isLiveApi ? apiProducts : storeProducts;
  const [chartRange, setChartRange] = useState<"7d" | "30d">("7d");

  const lowStockCount = products.filter((p) => {
    const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
    return totalStock < 15;
  }).length;

  const statusLabels: Record<string, string> = {
    pending: "Pending",
    processing: a.orders.processing,
    shipped: a.orders.shipped,
    delivered: a.orders.delivered,
    completed: "Completed",
    cancelled: a.orders.cancelled,
  };

  const chartData = chartRange === "7d" ? REVENUE_7D : REVENUE_30D;
  const maxRevenue = Math.max(...chartData.map((d) => d.amount), 1);
  const periodSum = chartData.reduce((sum, d) => sum + d.amount, 0);

  const orderStatusCounts = {
    processing: liveOrders.filter(
      (o) => o.status === "processing" || o.status === "pending"
    ).length,
    shipped: liveOrders.filter((o) => o.status === "shipped").length,
    delivered: liveOrders.filter(
      (o) => o.status === "delivered" || o.status === "completed"
    ).length,
    cancelled: liveOrders.filter((o) => o.status === "cancelled").length,
  };
  const totalMockOrders = Math.max(liveOrders.length, 1);

  return (
    <div className="space-y-7 animate-in fade-in duration-300">
      {/* Executive Header Row */}
      {/* <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gray-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {a.overviewEyebrow}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
            {a.overviewTitle}
          </h1>
          <p className="mt-1 text-xs text-gray-500">{a.overviewSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={localePath("/admin/orders")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 hover:text-gray-950"
          >
            <ClipboardList className="h-4 w-4 text-gray-500" />
            <span>{a.manageOrders}</span>
          </Link>
          <Link
            href={localePath("/admin/products/add")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            <span>{a.addNewProduct}</span>
          </Link>
        </div>
      </div> */}

      {/* 4 Elevated KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: a.grossRevenue,
            value: "$85,456",
            trend: "+28.4%",
            sub: a.vsLastMonth,
            icon: DollarSign,
            positive: true,
            bars: [42, 58, 48, 72, 65, 92, 80],
          },
          {
            label: a.totalOrders,
            value: String(totalOrdersCount),
            trend: "+18.2%",
            sub: a.thisMonth,
            icon: ShoppingBag,
            positive: true,
            bars: [50, 62, 55, 70, 68, 86, 78],
          },
          {
            label: a.avgOrderValue,
            value: "$654.20",
            trend: "+5.1%",
            sub: a.drivingBasket,
            icon: TrendingUp,
            positive: true,
            bars: [60, 64, 58, 66, 72, 75, 74],
          },
          {
            label: a.lowStockItems,
            value: `${lowStockCount} SKUs`,
            trend: lowStockCount > 0 ? "Alert" : "OK",
            sub: a.replenishmentNeeded,
            icon: AlertTriangle,
            positive: false,
            bars: [30, 45, 38, 60, 52, 70, 64],
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="group relative flex flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition hover:border-gray-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500">
                    {kpi.label}
                  </p>
                  <p
                    className={`mt-2 font-mono text-2xl font-black tabular-nums tracking-tight ${kpi.positive ? "text-gray-950" : "text-rose-600"
                      }`}
                  >
                    {kpi.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.positive
                      ? "bg-gray-100 text-gray-700 group-hover:bg-gray-900 group-hover:text-white"
                      : "bg-rose-50 text-rose-600"
                    } transition-colors`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span
                    className={`inline-flex items-center rounded-md px-1.5 py-0.5 font-mono font-bold ${kpi.positive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                      }`}
                  >
                    {kpi.trend}
                  </span>
                  <span className="truncate text-gray-500">{kpi.sub}</span>
                </div>

                {/* Mini Sparkline */}
                <div className="flex h-6 items-end gap-0.5">
                  {kpi.bars.map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${h}%` }}
                      className={`w-1 rounded-full ${i === kpi.bars.length - 1
                          ? kpi.positive
                            ? "bg-gray-900"
                            : "bg-rose-500"
                          : "bg-gray-200"
                        }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Chart + Order Breakdown / Shortcuts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Revenue Bar Chart (8 cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-bold text-gray-950">
                {a.revenueChartTitle}
              </h2>
              <p className="text-xs text-gray-500">{a.revenueChartSub}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
                  {a.periodTotal}
                </span>
                <span className="font-mono text-sm font-black text-gray-950">
                  {formatMoney(periodSum)}
                </span>
              </div>

              <div className="inline-flex rounded-xl border border-gray-200 bg-gray-100 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setChartRange("7d")}
                  className={`rounded-lg px-3 py-1 transition cursor-pointer ${chartRange === "7d"
                      ? "bg-white text-gray-950 shadow-xs"
                      : "text-gray-500 hover:text-gray-900"
                    }`}
                >
                  {a.range7d}
                </button>
                <button
                  type="button"
                  onClick={() => setChartRange("30d")}
                  className={`rounded-lg px-3 py-1 transition cursor-pointer ${chartRange === "30d"
                      ? "bg-white text-gray-950 shadow-xs"
                      : "text-gray-500 hover:text-gray-900"
                    }`}
                >
                  {a.range30d}
                </button>
              </div>
            </div>
          </div>

          {/* Bar Chart Stage */}
          <div className="mt-8 grid h-52 items-end gap-3 sm:gap-5" style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}>
            {chartData.map((bar) => {
              const heightPct = Math.max(
                14,
                Math.round((bar.amount / maxRevenue) * 100)
              );
              return (
                <div
                  key={bar.label}
                  className="group flex h-full flex-col items-center justify-end gap-2"
                >
                  <div className="relative flex h-full w-full items-end justify-center">
                    {/* Hover Tooltip */}
                    <div className="pointer-events-none absolute -top-9 z-10 hidden whitespace-nowrap rounded-lg bg-gray-950 px-2.5 py-1 font-mono text-[10px] font-bold text-white shadow-lg group-hover:block">
                      {formatMoney(bar.amount)}
                    </div>

                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-12 rounded-t-xl bg-gray-200 transition-all duration-300 group-hover:bg-gray-900"
                    />
                  </div>
                  <span className="font-mono text-[11px] font-medium text-gray-500 group-hover:font-bold group-hover:text-gray-900">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Breakdown & Quick Shortcuts (4 cols) */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-gray-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] lg:col-span-4">
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-gray-950">
                {a.orderStatusTitle}
              </h2>
              <p className="text-xs text-gray-500">{a.orderStatusSub}</p>
            </div>

            {/* Stacked Progress Bar */}
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
              {(["delivered", "shipped", "processing", "cancelled"] as const).map(
                (key) => {
                  const pct = (orderStatusCounts[key] / totalMockOrders) * 100;
                  if (pct === 0) return null;
                  return (
                    <div
                      key={key}
                      style={{ width: `${pct}%` }}
                      className={STATUS_STYLE[key].bar}
                    />
                  );
                }
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {(["delivered", "shipped", "processing", "cancelled"] as const).map(
                (key) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/80 px-3 py-2"
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-gray-600">
                      <span
                        className={`h-2 w-2 rounded-full ${STATUS_STYLE[key].dot}`}
                      />
                      {statusLabels[key]}
                    </span>
                    <span className="font-mono text-xs font-bold text-gray-900">
                      {orderStatusCounts[key]}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {a.quickActionsTitle}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={localePath("/admin/logs")}
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-950"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <ScrollText className="h-3.5 w-3.5 text-gray-500" />
                  <span className="truncate">{a.viewLogs}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              </Link>

              <Link
                href={localePath("/admin/settings")}
                className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-950"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Settings className="h-3.5 w-3.5 text-gray-500" />
                  <span className="truncate">{a.storeSettings}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Inventory Watchlist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders Table (8 cols) */}
        <div className="overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] lg:col-span-8">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
            <div>
              <h2 className="text-sm font-bold text-gray-950">
                {a.recentOrders}
              </h2>
              <p className="text-xs text-gray-500">{a.recentOrdersSub}</p>
            </div>
            <Link
              href={localePath("/admin/orders")}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-gray-950"
            >
              <span>{a.viewAll}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {liveOrders.slice(0, 6).map((order) => {
              const st = STATUS_STYLE[order.status] ?? STATUS_STYLE.pending;
              const location = [order.city, order.country]
                .filter(Boolean)
                .join(", ");
              const formattedDate = order.created_at
                ? new Date(order.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Recent";
              return (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-3 px-6 py-3.5 transition hover:bg-gray-50/80 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 font-mono text-xs font-bold text-gray-700 ring-1 ring-gray-200">
                      {getInitials(order.customer_name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-gray-950">
                          {order.order_id}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                          {statusLabels[order.status] ?? order.status}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {order.customer_name}
                        {location ? ` · ${location}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-mono text-sm font-bold tabular-nums text-gray-950">
                      {formatMoney(order.total_amount)}
                    </p>
                    <p className="font-mono text-[10px] uppercase text-gray-400">
                      {formattedDate} · {order.payment_method || "cod"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Inventory Watchlist (4 cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-gray-950">
                  {a.inventorySnapshot}
                </h2>
                <p className="text-xs text-gray-500">
                  {products.length} {a.activeProducts}
                </p>
              </div>
              <Package className="h-4 w-4 text-gray-400" />
            </div>

            <div className="space-y-3">
              {products.slice(0, 4).map((product) => {
                const totalStock = product.variants.reduce(
                  (sum, v) => sum + v.stock,
                  0
                );
                const stockPct = Math.min(100, Math.round((totalStock / 50) * 100));
                const isLow = totalStock < 15;

                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-2.5 transition hover:border-gray-200 hover:bg-gray-50"
                  >
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
                      <Image
                        src={product.thumbnail}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-gray-900">
                          {product.name}
                        </p>
                        <span
                          className={`shrink-0 font-mono text-[11px] font-bold ${isLow ? "text-rose-600" : "text-gray-700"
                            }`}
                        >
                          {totalStock} {dict.common.units}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200/80">
                        <div
                          style={{ width: `${stockPct}%` }}
                          className={`h-full rounded-full ${isLow ? "bg-rose-500" : "bg-gray-800"
                            }`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 border-t border-gray-100 pt-4">
            <Link
              href={localePath("/admin/products")}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-gray-950"
            >
              <Package className="h-4 w-4 text-gray-500" />
              <span>{a.openFullCatalog}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
