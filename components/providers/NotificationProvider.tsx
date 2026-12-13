"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getOrderSocket } from "@/lib/socket";
import { useNotificationStore } from "@/store/useNotificationStore";
import type { OrderNotification } from "@/types/notification";

function normalizeNotification(raw: unknown): OrderNotification | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  return {
    id: Number(r.id ?? Date.now()),
    type: String(r.type ?? "order_created"),
    title: String(r.title ?? "Order Notification"),
    message: String(r.message ?? ""),
    order_id: String(r.order_id ?? ""),
    order_db_id: Number(r.order_db_id ?? 0),
    customer_name: String(r.customer_name ?? ""),
    total_amount: Number(r.total_amount ?? 0),
    currency: String(r.currency ?? "USD"),
    status: String(r.status ?? "pending"),
    is_read: Boolean(r.is_read ?? false),
    created_at: String(r.created_at ?? new Date().toISOString()),
  };
}

export default function NotificationProvider() {
  const queryClient = useQueryClient();
  const setConnected = useNotificationStore((s) => s.setConnected);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  const receiveNotification = useNotificationStore((s) => s.receiveNotification);
  const applyReadSync = useNotificationStore((s) => s.applyReadSync);
  const applyDeleteSync = useNotificationStore((s) => s.applyDeleteSync);
  const applyClearSync = useNotificationStore((s) => s.applyClearSync);

  useEffect(() => {
    fetchNotifications();

    const socket = getOrderSocket();

    const handleConnect = () => {
      setConnected(true);
      socket.emit("join:orders");
      fetchNotifications();
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleConnectError = () => {
      setConnected(false);
    };

    const handleOrderNotification = (payload: unknown) => {
      const notif = normalizeNotification(payload);
      if (!notif) return;

      const added = receiveNotification(notif);
      // Keep React Query order lists fresh in real time
      queryClient.invalidateQueries({ queryKey: ["getOrders"] });

      if (added) {
        const toastContent = notif.message
          ? `${notif.title}: ${notif.message}`
          : notif.title;
        if (notif.type === "order_created") {
          toast.success(toastContent, { toastId: `notif-${notif.id}` });
        } else if (notif.type === "order_deleted") {
          toast.warning(toastContent, { toastId: `notif-${notif.id}` });
        } else {
          toast.info(toastContent, { toastId: `notif-${notif.id}` });
        }
      }
    };

    const handleNotificationsRead = (payload: unknown) => {
      if (!payload || typeof payload !== "object") return;
      const p = payload as Record<string, unknown>;
      applyReadSync(Number(p.id ?? 0), Boolean(p.all));
    };

    const handleNotificationDeleted = (payload: unknown) => {
      if (!payload || typeof payload !== "object") return;
      const p = payload as Record<string, unknown>;
      const id = Number(p.id ?? 0);
      if (id > 0) applyDeleteSync(id);
    };

    const handleNotificationsCleared = () => {
      applyClearSync();
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("order:notification", handleOrderNotification);
    socket.on("notifications:read", handleNotificationsRead);
    socket.on("notifications:deleted", handleNotificationDeleted);
    socket.on("notifications:cleared", handleNotificationsCleared);

    if (!socket.connected) {
      socket.connect();
    } else {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("order:notification", handleOrderNotification);
      socket.off("notifications:read", handleNotificationsRead);
      socket.off("notifications:deleted", handleNotificationDeleted);
      socket.off("notifications:cleared", handleNotificationsCleared);
    };
  }, [
    applyClearSync,
    applyDeleteSync,
    applyReadSync,
    fetchNotifications,
    queryClient,
    receiveNotification,
    setConnected,
  ]);

  return null;
}
