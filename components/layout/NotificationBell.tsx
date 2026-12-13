"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  Package,
  RefreshCw,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useI18n } from "@/i18n/I18nProvider";
import type { OrderNotification } from "@/types/notification";

const emptySubscribe = () => () => {};

interface NotificationBellProps {
  variant?: "storefront" | "admin";
}

function formatRelativeTime(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 15) return "Just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatAmount(amount: number, currency = "USD"): string {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

const STATUS_PILL_CLASS: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-indigo-50 text-indigo-700 border-indigo-200",
  shipped: "bg-sky-50 text-sky-700 border-sky-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

function NotificationIcon({ type }: { type: string }) {
  if (type === "order_created") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
        <ShoppingBag className="h-4 w-4" />
      </span>
    );
  }
  if (type === "order_deleted") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/70">
        <Trash2 className="h-4 w-4" />
      </span>
    );
  }
  if (type === "order_status_updated") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70">
        <RefreshCw className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 ring-1 ring-slate-200/70">
      <Package className="h-4 w-4" />
    </span>
  );
}

export default function NotificationBell({
  variant = "storefront",
}: NotificationBellProps) {
  const router = useRouter();
  const { dict, localePath } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const notifications = useNotificationStore((s) => s.notifications);
  const rawUnreadCount = useNotificationStore((s) => s.unreadCount);
  const rawConnected = useNotificationStore((s) => s.isConnected);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const deleteNotification = useNotificationStore((s) => s.deleteNotification);
  const clearAll = useNotificationStore((s) => s.clearAll);

  const unreadCount = isHydrated ? rawUnreadCount : 0;
  const isConnected = isHydrated ? rawConnected : false;

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelectNotification = (notif: OrderNotification) => {
    if (!notif.is_read) {
      void markAsRead(notif.id);
    }
    setOpen(false);

    if (variant === "admin") {
      router.push(localePath("/admin/orders"));
      return;
    }

    if (notif.order_id && notif.type !== "order_deleted") {
      router.push(
        localePath(
          `/checkout/success?orderId=${encodeURIComponent(notif.order_id)}`
        )
      );
    }
  };

  const buttonClass =
    variant === "admin"
      ? "relative flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 hover:text-gray-900 cursor-pointer"
      : "relative p-2 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-full transition cursor-pointer";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={buttonClass}
        aria-label={dict.navbar.notifications}
        aria-expanded={open}
        aria-haspopup="true"
        title={dict.navbar.notifications}
      >
        <Bell className={variant === "admin" ? "h-4 w-4" : "h-5 w-5"} />

        {/* Unread count badge */}
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : (
          <span
            className={`absolute ${
              variant === "admin" ? "right-2 top-2" : "right-1.5 top-1.5"
            } h-2 w-2 rounded-full ring-2 ring-white ${
              isConnected ? "bg-emerald-500" : "bg-slate-300"
            }`}
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={dict.navbar.notifications}
          className="absolute right-0 top-full z-50 mt-2.5 w-[340px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-slate-900/5 sm:w-[390px]"
        >
          {/* Dropdown Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 truncate">
                {dict.navbar.notifications}
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                  {unreadCount}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  isConnected
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isConnected
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-amber-500"
                  }`}
                />
                {isConnected
                  ? dict.navbar.notificationsLive
                  : dict.navbar.notificationsOffline}
              </span>
            </div>

            {notifications.length > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void markAllAsRead()}
                    title={dict.navbar.markAllRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {dict.navbar.markAllRead}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void clearAll()}
                  title={dict.navbar.clearNotifications}
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Notification Items List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Bell className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  {dict.navbar.noNotificationsTitle}
                </p>
                <p className="mt-1 max-w-[240px] text-[11px] leading-relaxed text-slate-500">
                  {dict.navbar.noNotificationsDesc}
                </p>
              </div>
            ) : (
              notifications.map((notif) => {
                const statusKey = (notif.status || "pending").toLowerCase();
                const statusClass =
                  STATUS_PILL_CLASS[statusKey] ||
                  "bg-slate-100 text-slate-700 border-slate-200";
                const formattedAmount = formatAmount(
                  notif.total_amount,
                  notif.currency
                );

                return (
                  <div
                    key={`${notif.id}-${notif.created_at}`}
                    onClick={() => handleSelectNotification(notif)}
                    className={`group relative flex cursor-pointer items-start gap-3 px-4 py-3 transition hover:bg-slate-50 ${
                      !notif.is_read ? "bg-sky-50/40" : "bg-white"
                    }`}
                  >
                    <NotificationIcon type={notif.type} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-xs leading-snug ${
                            !notif.is_read
                              ? "font-bold text-slate-950"
                              : "font-semibold text-slate-700"
                          }`}
                        >
                          {notif.title}
                        </p>
                        <span className="shrink-0 text-[10px] font-medium text-slate-400">
                          {formatRelativeTime(notif.created_at)}
                        </span>
                      </div>

                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                        {notif.message}
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {notif.order_id && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                            {notif.order_id}
                          </span>
                        )}
                        {formattedAmount && (
                          <span className="font-mono text-[10px] font-bold text-slate-900">
                            {formattedAmount}
                          </span>
                        )}
                        {notif.status && (
                          <span
                            className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase ${statusClass}`}
                          >
                            {notif.status}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-center gap-1.5 pt-0.5">
                      {!notif.is_read && (
                        <span className="h-2 w-2 rounded-full bg-sky-500" />
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void deleteNotification(notif.id);
                        }}
                        aria-label="Dismiss notification"
                        className="rounded p-0.5 text-slate-300 opacity-0 transition hover:bg-slate-200/70 hover:text-slate-700 group-hover:opacity-100 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Dropdown Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-[11px]">
            {variant === "admin" ? (
              <>
                <Link
                  href={localePath("/admin/orders")}
                  onClick={() => setOpen(false)}
                  className="font-semibold text-slate-900 hover:text-emerald-700 transition"
                >
                  {dict.navbar.viewAllOrders} →
                </Link>
                <Link
                  href={localePath("/admin/logs")}
                  onClick={() => setOpen(false)}
                  className="font-medium text-slate-500 hover:text-slate-800 transition"
                >
                  {dict.navbar.viewApiLogs}
                </Link>
              </>
            ) : (
              <>
                <span className="text-slate-500 font-medium">
                  Socket.IO Real-Time
                </span>
                <Link
                  href={localePath("/admin/orders")}
                  onClick={() => setOpen(false)}
                  className="font-semibold text-slate-900 hover:text-sky-700 transition"
                >
                  {dict.navbar.viewAllOrders} →
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
