"use client";

import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Activity,
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  Radio,
  RefreshCw,
  ScrollText,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  useClearApiLogs,
  useDeleteApiLog,
  useGetApiLogs,
  type ApiHttpMethod,
  type ApiLogItem,
  type ApiLogLevel,
} from "@/hooks/useApiLogs";
import { useI18n } from "@/i18n/I18nProvider";

const LEVEL_BADGE: Record<ApiLogLevel, string> = {
  info: "border-slate-200 bg-slate-100 text-slate-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  error: "border-rose-200 bg-rose-50 text-rose-700",
};

const METHOD_BADGE: Record<string, string> = {
  GET: "border-sky-200 bg-sky-50 text-sky-700",
  POST: "border-emerald-200 bg-emerald-50 text-emerald-700",
  PATCH: "border-amber-200 bg-amber-50 text-amber-700",
  PUT: "border-indigo-200 bg-indigo-50 text-indigo-700",
  DELETE: "border-rose-200 bg-rose-50 text-rose-700",
};

const METHOD_FILTERS: Array<"all" | ApiHttpMethod> = [
  "all",
  "GET",
  "POST",
  "PATCH",
  "PUT",
  "DELETE",
];

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function buildPageNumbers(
  current: number,
  totalPages: number
): (number | "...")[] {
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

function formatTimestamp(raw: string): string {
  if (!raw) return "—";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return raw;
  return dt.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatLatency(ms: number): string {
  if (!Number.isFinite(ms)) return "0 ms";
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  if (ms < 1) return `${ms.toFixed(2)} ms`;
  return `${ms.toFixed(1)} ms`;
}

function prettyFormatPayload(raw: string): string {
  if (!raw || !raw.trim()) return "";
  try {
    const parsed = JSON.parse(raw);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return raw;
  }
}

function parseHeadersObject(raw: string): Record<string, string> {
  if (!raw || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // ignore invalid json
  }
  return {};
}

function truncatePreview(raw: string, maxLen = 96): string {
  if (!raw) return "";
  const compact = raw.replace(/\s+/g, " ").trim();
  if (compact.length <= maxLen) return compact;
  return `${compact.slice(0, maxLen)}…`;
}

export default function AdminLogsView() {
  const { dict } = useI18n();
  const l = dict.admin.logs;

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [levelFilter, setLevelFilter] = useState<"all" | ApiLogLevel>("all");
  const [methodFilter, setMethodFilter] = useState<"all" | ApiHttpMethod>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [livePolling, setLivePolling] = useState(true);
  const [selectedLog, setSelectedLog] = useState<ApiLogItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<"both" | "request" | "response">("both");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const {
    data: logsResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetApiLogs(
    {
      q: debouncedSearch || undefined,
      level: levelFilter,
      method: methodFilter,
      page,
      limit,
    },
    {
      refetchInterval: livePolling ? 5000 : false,
    }
  );

  const clearLogsMutation = useClearApiLogs();
  const deleteLogMutation = useDeleteApiLog();

  const logs = logsResponse?.logs ?? [];
  const total = logsResponse?.total ?? 0;
  const totalPages = logsResponse?.total_pages ?? 1;
  const stats = logsResponse?.stats ?? {
    total: 0,
    success: 0,
    info: 0,
    warning: 0,
    error: 0,
    avg_latency_ms: 0,
  };
  const isError = logsResponse?.status === "failed";

  const levelLabels: Record<ApiLogLevel, string> = {
    info: l.filterInfo,
    success: l.filterSuccess,
    warning: l.filterWarning,
    error: l.filterError,
  };

  const handleClearAll = async () => {
    if (stats.total === 0 && logs.length === 0) return;
    const confirmed = window.confirm(
      "Clear all stored API request & response logs from the server?"
    );
    if (!confirmed) return;

    const res = await clearLogsMutation.mutateAsync();
    if (res.status === "success") {
      setSelectedLog(null);
      setPage(1);
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  };

  const handleDeleteSingle = async (id: number) => {
    const res = await deleteLogMutation.mutateAsync(id);
    if (res.status === "success") {
      if (selectedLog?.id === id) {
        setSelectedLog(null);
      }
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const pageNumbers = buildPageNumbers(page, totalPages);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">
            {l.eyebrow}
          </span>
          <h1 className="mt-0.5 font-serif text-2xl font-black uppercase text-gray-900 sm:text-3xl">
            {l.title} ({total})
          </h1>
          <p className="mt-1 text-xs text-gray-500">{l.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setLivePolling((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-xs transition ${
              livePolling
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Radio
              className={`h-3.5 w-3.5 ${livePolling ? "animate-pulse text-emerald-600" : "text-gray-400"}`}
            />
            <span>{l.liveAuto}</span>
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-xs transition hover:border-gray-300 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>{l.refresh}</span>
          </button>

          {(stats.total > 0 || logs.length > 0) && (
            <button
              type="button"
              onClick={handleClearAll}
              disabled={clearLogsMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{l.clearLogs}</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-gray-500">
            <span>Total</span>
            <Activity className="h-3.5 w-3.5 text-gray-400" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-gray-900">
            {stats.total}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 shadow-xs">
          <div className="text-[11px] font-mono uppercase text-emerald-700">
            2xx {l.filterSuccess}
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-emerald-700">
            {stats.success}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-3.5 shadow-xs">
          <div className="text-[11px] font-mono uppercase text-amber-700">
            4xx {l.filterWarning}
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-amber-700">
            {stats.warning}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-3.5 shadow-xs">
          <div className="text-[11px] font-mono uppercase text-rose-700">
            5xx {l.filterError}
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-rose-700">
            {stats.error}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-gray-200 bg-white p-3.5 shadow-xs sm:col-span-1">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-gray-500">
            <span>Avg Latency</span>
            <Clock className="h-3.5 w-3.5 text-gray-400" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold text-gray-900">
            {formatLatency(stats.avg_latency_ms)}
          </p>
        </div>
      </div>

      {/* Error Banner */}
      {isError && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Unable to load server API logs</p>
              <p className="mt-0.5 font-mono text-[11px] text-rose-600">
                {logsResponse?.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 font-mono text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={l.searchPlaceholder}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-8 font-mono text-xs text-gray-900 placeholder-gray-400 focus:border-gray-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-gray-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-700"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 self-stretch lg:self-auto">
            {(
              [
                { id: "all", label: l.filterAll },
                { id: "success", label: l.filterSuccess },
                { id: "warning", label: l.filterWarning },
                { id: "error", label: l.filterError },
                { id: "info", label: l.filterInfo },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setLevelFilter(tab.id);
                  setPage(1);
                }}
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

        {/* Method Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] font-semibold uppercase text-gray-400">
              Method:
            </span>
            {METHOD_FILTERS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMethodFilter(m);
                  setPage(1);
                }}
                className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase transition ${
                  methodFilter === m
                    ? "border-gray-900 bg-gray-900 text-white"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                {m === "all" ? l.filterAll : m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-gray-500">
            <span>Rows:</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 font-mono text-xs text-gray-800 focus:border-gray-900 focus:outline-none"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-100 font-mono text-[11px] uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3.5">{l.colTime}</th>
                <th className="px-4 py-3.5">{l.colActor}</th>
                <th className="px-4 py-3.5">{l.colAction}</th>
                <th className="px-4 py-3.5">{l.colLevel}</th>
                <th className="px-4 py-3.5">{l.colLatency}</th>
                <th className="px-4 py-3.5">{l.colIp}</th>
                <th className="px-4 py-3.5 text-right">{l.inspect}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-28 rounded bg-gray-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-14 rounded-full bg-gray-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-52 rounded bg-gray-200" />
                      <div className="mt-1.5 h-3 w-72 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-20 rounded-full bg-gray-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-14 rounded bg-gray-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-24 rounded bg-gray-200" />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="ml-auto h-7 w-16 rounded-lg bg-gray-200" />
                    </td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center font-mono text-gray-400"
                  >
                    <ScrollText className="mx-auto mb-2 h-6 w-6 text-gray-300" />
                    {l.empty}
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const fullPath = log.query
                    ? `${log.path}?${log.query}`
                    : log.path;
                  const reqPreview = truncatePreview(log.request_body, 85);
                  const resPreview = truncatePreview(log.response_body, 85);
                  const methodClass =
                    METHOD_BADGE[log.method] ||
                    "border-slate-200 bg-slate-100 text-slate-700";

                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className="cursor-pointer transition odd:bg-white even:bg-gray-50/50 hover:bg-gray-100/80"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-gray-500">
                        <div>{formatTimestamp(log.created_at)}</div>
                        <div className="text-[10px] text-gray-400">
                          #{log.id}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${methodClass}`}
                        >
                          {log.method}
                        </span>
                      </td>

                      <td className="max-w-md px-4 py-3.5">
                        <p
                          className="truncate font-mono text-xs font-bold text-gray-900"
                          title={fullPath}
                        >
                          {fullPath}
                        </p>
                        <div className="mt-1 space-y-0.5 font-mono text-[11px]">
                          {reqPreview && (
                            <p className="flex items-center gap-1 truncate text-sky-700">
                              <ArrowUpRight className="h-3 w-3 shrink-0" />
                              <span className="font-semibold">REQ:</span>
                              <span className="truncate text-gray-600">
                                {reqPreview}
                              </span>
                            </p>
                          )}
                          {resPreview && (
                            <p className="flex items-center gap-1 truncate text-emerald-700">
                              <ArrowDownLeft className="h-3 w-3 shrink-0" />
                              <span className="font-semibold">RES:</span>
                              <span className="truncate text-gray-600">
                                {resPreview}
                              </span>
                            </p>
                          )}
                          {log.error_message && (
                            <p className="truncate text-rose-600">
                              ERR: {truncatePreview(log.error_message, 85)}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                            LEVEL_BADGE[log.level]
                          }`}
                        >
                          <span>{log.status_code}</span>
                          <span className="text-[10px] opacity-80">
                            {levelLabels[log.level]}
                          </span>
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-gray-700">
                        {formatLatency(log.latency_ms)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-gray-500">
                        {log.ip}
                      </td>

                      <td
                        className="whitespace-nowrap px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-gray-700 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white"
                          >
                            <Eye className="h-3 w-3" />
                            <span>{l.inspect}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSingle(log.id)}
                            disabled={deleteLogMutation.isPending}
                            className="rounded-lg border border-gray-200 bg-white p-1.5 text-gray-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                            title="Delete log"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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

        {/* Pagination Footer */}
        {total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 bg-gray-50/60 px-4 py-3 sm:flex-row">
            <p className="font-mono text-[11px] text-gray-500">
              Showing{" "}
              <span className="font-bold text-gray-900">
                {(page - 1) * limit + 1}
              </span>
              –
              <span className="font-bold text-gray-900">
                {Math.min(page * limit, total)}
              </span>{" "}
              of <span className="font-bold text-gray-900">{total}</span> logs
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-100 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {pageNumbers.map((item, idx) =>
                item === "..." ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-2 font-mono text-xs text-gray-400"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPage(item)}
                    className={`h-8 min-w-[2rem] rounded-lg px-2 font-mono text-xs font-semibold transition ${
                      page === item
                        ? "bg-gray-900 text-white"
                        : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-100 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Request & Response Inspector Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-gray-200 bg-gray-50 px-5 py-4">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-md border px-2 py-0.5 font-mono text-xs font-bold uppercase ${
                      METHOD_BADGE[selectedLog.method] ||
                      "border-slate-200 bg-slate-100 text-slate-700"
                    }`}
                  >
                    {selectedLog.method}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${
                      LEVEL_BADGE[selectedLog.level]
                    }`}
                  >
                    HTTP {selectedLog.status_code}
                  </span>
                  <span className="rounded-md bg-gray-200/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-gray-700">
                    {formatLatency(selectedLog.latency_ms)}
                  </span>
                  <span className="font-mono text-[11px] text-gray-500">
                    Log #{selectedLog.id}
                  </span>
                </div>

                <p className="break-all font-mono text-sm font-bold text-gray-900">
                  {selectedLog.query
                    ? `${selectedLog.path}?${selectedLog.query}`
                    : selectedLog.path}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-gray-500">
                  <span>Time: {formatTimestamp(selectedLog.created_at)}</span>
                  <span>IP: {selectedLog.ip}</span>
                  {selectedLog.user_agent && (
                    <span className="max-w-md truncate" title={selectedLog.user_agent}>
                      UA: {selectedLog.user_agent}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-xl border border-gray-200 bg-white p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                aria-label="Close inspector"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal View Switcher */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-white px-5 py-2.5">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "both", label: "Request & Response" },
                    { id: "request", label: "Request Only" },
                    { id: "response", label: "Response Only" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInspectorTab(t.id)}
                    className={`rounded-lg px-3 py-1 font-mono text-[11px] font-semibold transition ${
                      inspectorTab === t.id
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleDeleteSingle(selectedLog.id)}
                disabled={deleteLogMutation.isPending}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
            </div>

            {/* Error Banner if handler returned an error */}
            {selectedLog.error_message && (
              <div className="border-b border-rose-200 bg-rose-50 px-5 py-2.5 font-mono text-xs text-rose-700">
                <span className="font-bold">Error:</span>{" "}
                {selectedLog.error_message}
              </div>
            )}

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-5">
              <div
                className={`grid gap-5 ${
                  inspectorTab === "both" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
                }`}
              >
                {/* REQUEST PANEL */}
                {(inspectorTab === "both" || inspectorTab === "request") && (
                  <div className="space-y-4 rounded-xl border border-sky-200/80 bg-sky-50/20 p-4">
                    <div className="flex items-center justify-between border-b border-sky-100 pb-2">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-sky-800">
                        <ArrowUpRight className="h-4 w-4" />
                        <span>Request</span>
                      </div>
                      {selectedLog.request_body && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              "req-body",
                              prettyFormatPayload(selectedLog.request_body)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-sky-700 hover:bg-sky-50"
                        >
                          {copiedKey === "req-body" ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy Body</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Query Params */}
                    {selectedLog.query && (
                      <div>
                        <p className="mb-1 font-mono text-[10px] font-bold uppercase text-gray-500">
                          Query String
                        </p>
                        <pre className="overflow-x-auto rounded-lg border border-gray-200 bg-white p-2.5 font-mono text-[11px] text-gray-800">
                          ?{selectedLog.query}
                        </pre>
                      </div>
                    )}

                    {/* Request Body */}
                    <div>
                      <p className="mb-1 font-mono text-[10px] font-bold uppercase text-gray-500">
                        Request Body
                      </p>
                      {selectedLog.request_body ? (
                        <pre className="max-h-72 overflow-auto rounded-lg border border-gray-200 bg-gray-950 p-3 font-mono text-[11px] leading-relaxed text-sky-200">
                          {prettyFormatPayload(selectedLog.request_body)}
                        </pre>
                      ) : (
                        <div className="rounded-lg border border-dashed border-gray-200 bg-white px-3 py-4 text-center font-mono text-[11px] text-gray-400">
                          (empty request body)
                        </div>
                      )}
                    </div>

                    {/* Request Headers */}
                    <div>
                      <p className="mb-1 font-mono text-[10px] font-bold uppercase text-gray-500">
                        Request Headers
                      </p>
                      <div className="max-h-52 overflow-auto rounded-lg border border-gray-200 bg-white p-2.5 font-mono text-[11px]">
                        {Object.entries(
                          parseHeadersObject(selectedLog.request_headers)
                        ).length === 0 ? (
                          <span className="text-gray-400">(no headers)</span>
                        ) : (
                          <dl className="space-y-1">
                            {Object.entries(
                              parseHeadersObject(selectedLog.request_headers)
                            ).map(([k, v]) => (
                              <div key={k} className="flex gap-2 break-all">
                                <dt className="shrink-0 font-semibold text-gray-700">
                                  {k}:
                                </dt>
                                <dd className="text-gray-500">{v}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* RESPONSE PANEL */}
                {(inspectorTab === "both" || inspectorTab === "response") && (
                  <div className="space-y-4 rounded-xl border border-emerald-200/80 bg-emerald-50/20 p-4">
                    <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-emerald-800">
                        <ArrowDownLeft className="h-4 w-4" />
                        <span>Response (HTTP {selectedLog.status_code})</span>
                      </div>
                      {selectedLog.response_body && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              "res-body",
                              prettyFormatPayload(selectedLog.response_body)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          {copiedKey === "res-body" ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy Body</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Response Body */}
                    <div>
                      <p className="mb-1 font-mono text-[10px] font-bold uppercase text-gray-500">
                        Response Body
                      </p>
                      {selectedLog.response_body ? (
                        <pre className="max-h-80 overflow-auto rounded-lg border border-gray-200 bg-gray-950 p-3 font-mono text-[11px] leading-relaxed text-emerald-200">
                          {prettyFormatPayload(selectedLog.response_body)}
                        </pre>
                      ) : (
                        <div className="rounded-lg border border-dashed border-gray-200 bg-white px-3 py-4 text-center font-mono text-[11px] text-gray-400">
                          (empty response body)
                        </div>
                      )}
                    </div>

                    {/* Response Headers */}
                    <div>
                      <p className="mb-1 font-mono text-[10px] font-bold uppercase text-gray-500">
                        Response Headers
                      </p>
                      <div className="max-h-52 overflow-auto rounded-lg border border-gray-200 bg-white p-2.5 font-mono text-[11px]">
                        {Object.entries(
                          parseHeadersObject(selectedLog.response_headers)
                        ).length === 0 ? (
                          <span className="text-gray-400">(no headers)</span>
                        ) : (
                          <dl className="space-y-1">
                            {Object.entries(
                              parseHeadersObject(selectedLog.response_headers)
                            ).map(([k, v]) => (
                              <div key={k} className="flex gap-2 break-all">
                                <dt className="shrink-0 font-semibold text-gray-700">
                                  {k}:
                                </dt>
                                <dd className="text-gray-500">{v}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
