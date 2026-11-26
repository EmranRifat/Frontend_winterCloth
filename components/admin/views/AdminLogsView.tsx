"use client";

import React, { useState } from "react";
import { Search, Trash2, ScrollText } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type LogLevel = "info" | "success" | "warning" | "error";

interface ActivityLogItem {
  id: string;
  timestamp: string;
  level: LogLevel;
  actor: string;
  action: string;
  details: string;
  ip: string;
}

const INITIAL_LOGS: ActivityLogItem[] = [
  {
    id: "log-101",
    timestamp: "2026-11-25 11:24:10",
    level: "success",
    actor: "Emran Hasan (Admin)",
    action: "ORDER_STATUS_UPDATED",
    details: "Order #NP-2026-7491C marked as Shipped via DHL Express",
    ip: "103.112.48.21",
  },
  {
    id: "log-102",
    timestamp: "2026-11-25 11:12:44",
    level: "info",
    actor: "Emran Hasan (Admin)",
    action: "PRODUCT_CREATED",
    details: "Added 'Apex Sub-Zero Expedition Parka' (SKU: APX-PARKA-900)",
    ip: "103.112.48.21",
  },
  {
    id: "log-103",
    timestamp: "2026-11-25 10:55:02",
    level: "warning",
    actor: "Inventory Monitor",
    action: "LOW_STOCK_ALERT",
    details: "Chamonix Merino Shearling Aviator stock dropped below 15 units",
    ip: "127.0.0.1",
  },
  {
    id: "log-104",
    timestamp: "2026-11-25 10:31:18",
    level: "info",
    actor: "Emran Hasan (Admin)",
    action: "ADMIN_LOGIN",
    details: "Authenticated successfully to Admin Control Panel",
    ip: "103.112.48.21",
  },
  {
    id: "log-105",
    timestamp: "2026-11-25 09:47:55",
    level: "error",
    actor: "Payment Webhook",
    action: "PAYMENT_RETRY",
    details: "Gateway timeout on card authorization for #NP-2026-8809B (retried OK)",
    ip: "54.187.205.235",
  },
  {
    id: "log-106",
    timestamp: "2026-11-25 09:15:30",
    level: "success",
    actor: "Emran Hasan (Admin)",
    action: "SETTINGS_SAVED",
    details: "Updated storefront default language to Bengali (BN)",
    ip: "103.112.48.21",
  },
];

const LEVEL_BADGE: Record<LogLevel, string> = {
  info: "border-slate-200 bg-slate-100 text-slate-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  error: "border-rose-200 bg-rose-50 text-rose-700",
};

export default function AdminLogsView() {
  const { dict } = useI18n();
  const l = dict.admin.logs;

  const [logs, setLogs] = useState<ActivityLogItem[]>(INITIAL_LOGS);
  const [levelFilter, setLevelFilter] = useState<"all" | LogLevel>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const levelLabels: Record<LogLevel, string> = {
    info: l.filterInfo,
    success: l.filterSuccess,
    warning: l.filterWarning,
    error: l.filterError,
  };

  const filteredLogs = logs.filter((item) => {
    const matchesLevel = levelFilter === "all" || item.level === levelFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      item.actor.toLowerCase().includes(q) ||
      item.action.toLowerCase().includes(q) ||
      item.details.toLowerCase().includes(q) ||
      item.ip.toLowerCase().includes(q);
    return matchesLevel && matchesQuery;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
            {l.eyebrow}
          </span>
          <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {l.title} ({filteredLogs.length})
          </h1>
          <p className="mt-1 text-xs text-gray-500">{l.subtitle}</p>
        </div>

        {logs.length > 0 && (
          <button
            type="button"
            onClick={() => setLogs([])}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:self-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{l.clearLogs}</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={l.searchPlaceholder}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 font-mono text-xs text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 self-stretch sm:self-auto">
          {(
            [
              { id: "all", label: l.filterAll },
              { id: "info", label: l.filterInfo },
              { id: "success", label: l.filterSuccess },
              { id: "warning", label: l.filterWarning },
              { id: "error", label: l.filterError },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLevelFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs uppercase transition ${
                levelFilter === tab.id
                  ? "bg-gray-900 font-bold text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-100 font-mono text-[11px] uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3.5">{l.colTime}</th>
                <th className="px-4 py-3.5">{l.colLevel}</th>
                <th className="px-4 py-3.5">{l.colActor}</th>
                <th className="px-4 py-3.5">{l.colAction}</th>
                <th className="px-4 py-3.5 text-right">{l.colIp}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-12 text-center font-mono text-gray-400"
                  >
                    <ScrollText className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                    {l.empty}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition odd:bg-white even:bg-gray-50/50 hover:bg-gray-100/60"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-gray-500">
                      {log.timestamp}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          LEVEL_BADGE[log.level]
                        }`}
                      >
                        {levelLabels[log.level]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-gray-900">
                      {log.actor}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-[11px] font-bold text-gray-800">
                        {log.action}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {log.details}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-[11px] text-gray-500">
                      {log.ip}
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
