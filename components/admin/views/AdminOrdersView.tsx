"use client";

import React, { useState } from "react";
import {
  INITIAL_ORDERS,
  type MockAdminOrder,
  type OrderStatus,
  formatMoney,
} from "@/data/mockAdminData";
import { useI18n } from "@/i18n/I18nProvider";

const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  processing: "bg-amber-50 text-amber-700 border-amber-200",
  shipped: "bg-sky-50 text-sky-700 border-sky-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const STATUS_FILTERS: Array<"all" | OrderStatus> = [
  "all",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersView() {
  const { dict } = useI18n();
  const o = dict.admin.orders;

  const [orders, setOrders] = useState<MockAdminOrder[]>(INITIAL_ORDERS);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const statusLabels: Record<"all" | OrderStatus, string> = {
    all: o.all,
    processing: o.processing,
    shipped: o.shipped,
    delivered: o.delivered,
    cancelled: o.cancelled,
  };

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  const handleStatusChange = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order
      )
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
          {o.eyebrow}
        </span>
        <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
          {o.title} ({filteredOrders.length})
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
        <span className="mr-1 font-mono text-xs text-gray-500">
          {o.statusLabel}
        </span>
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition ${
              statusFilter === status
                ? "bg-gray-900 font-bold text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
            }`}
          >
            {statusLabels[status]}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-100 font-mono text-[11px] uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3.5">{o.colOrder}</th>
                <th className="px-4 py-3.5">{o.colCustomer}</th>
                <th className="px-4 py-3.5">{o.colCourier}</th>
                <th className="px-4 py-3.5">{o.colTotal}</th>
                <th className="px-4 py-3.5">{o.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr className="bg-white">
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center font-mono text-gray-500"
                  >
                    {o.empty}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition odd:bg-white even:bg-gray-50/50 hover:bg-gray-100/60"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-mono font-bold text-gray-900">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {order.garments.join(", ")}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-gray-900">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {order.location}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-gray-700">{order.courier}</p>
                      <p className="font-mono text-[10px] text-gray-500">
                        {order.trackingNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-gray-900">
                      {formatMoney(order.total)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Order ${order.orderNumber} status`}
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase outline-none ${
                          STATUS_BADGE_CLASS[order.status]
                        }`}
                      >
                        <option value="processing">{o.processing}</option>
                        <option value="shipped">{o.shipped}</option>
                        <option value="delivered">{o.delivered}</option>
                        <option value="cancelled">{o.cancelled}</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
