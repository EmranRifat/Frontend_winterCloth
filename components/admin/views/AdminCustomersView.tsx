"use client";

import React, { useState } from "react";
import { Search, MapPin } from "lucide-react";
import { MOCK_CUSTOMERS, formatMoney } from "@/data/mockAdminData";
import { useI18n } from "@/i18n/I18nProvider";

const TIER_STYLES: Record<string, string> = {
  "Arctic Circle": "border-gray-300 bg-gray-900 text-white",
  "Summit Elite": "border-amber-200 bg-amber-50 text-amber-700",
  Basecamp: "border-gray-200 bg-gray-100 text-gray-700",
};

export default function AdminCustomersView() {
  const { dict } = useI18n();
  const c = dict.admin.customers;
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCustomers = MOCK_CUSTOMERS.filter((cust) => {
    const q = searchQuery.toLowerCase();
    return (
      cust.name.toLowerCase().includes(q) ||
      cust.email.toLowerCase().includes(q) ||
      cust.location.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
          {c.eyebrow}
        </span>
        <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
          {c.title} ({filteredCustomers.length})
        </h1>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 font-mono text-xs text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-900"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-100 font-mono text-[11px] uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3.5">{c.colCustomer}</th>
                <th className="px-4 py-3.5">{c.colRegion}</th>
                <th className="px-4 py-3.5">{c.colTier}</th>
                <th className="px-4 py-3.5">{c.colOrders}</th>
                <th className="px-4 py-3.5">{c.colTotalSpent}</th>
                <th className="px-4 py-3.5 text-right">{c.colLastOrder}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.length === 0 ? (
                <tr className="bg-white">
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center font-mono text-gray-500"
                  >
                    {c.empty}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition odd:bg-white even:bg-gray-50/50 hover:bg-gray-100/60"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-gray-900">
                        {customer.name}
                      </p>
                      <p className="font-mono text-[11px] text-gray-500">
                        {customer.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-gray-700">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-gray-500" />
                        {customer.location}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          TIER_STYLES[customer.tier] || ""
                        }`}
                      >
                        {customer.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-gray-900">
                      {customer.ordersCount}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-gray-900">
                      {formatMoney(customer.totalSpent)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-gray-500">
                      {customer.lastOrderDate}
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
