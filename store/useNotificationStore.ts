"use client";

import { create } from "zustand";
import apiClient from "@/services/apiClient";
import type { OrderNotification } from "@/types/notification";

interface NotificationsApiResponse {
  success?: boolean;
  count?: number;
  unread_count?: number;
  data?: OrderNotification[];
}

interface NotificationStoreState {
  notifications: OrderNotification[];
  unreadCount: number;
  isConnected: boolean;
  isLoading: boolean;
  hasFetched: boolean;

  setConnected: (connected: boolean) => void;
  fetchNotifications: () => Promise<void>;
  receiveNotification: (notif: OrderNotification) => boolean;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: number) => Promise<void>;
  clearAll: () => Promise<void>;

  // Local sync actions invoked from Socket.IO broadcast events
  applyReadSync: (id: number, all: boolean) => void;
  applyDeleteSync: (id: number) => void;
  applyClearSync: () => void;
}

const MAX_NOTIFICATIONS = 50;

function countUnread(list: OrderNotification[]): number {
  return list.reduce((acc, item) => acc + (item.is_read ? 0 : 1), 0);
}

export const useNotificationStore = create<NotificationStoreState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isConnected: false,
  isLoading: false,
  hasFetched: false,

  setConnected: (connected) => set({ isConnected: connected }),

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const res = await apiClient.get<NotificationsApiResponse>(
        "/api/notifications",
        { params: { limit: 30 } }
      );
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      const unreadCount =
        typeof res.data?.unread_count === "number"
          ? res.data.unread_count
          : countUnread(list);
      set({
        notifications: list,
        unreadCount,
        isLoading: false,
        hasFetched: true,
      });
    } catch {
      set({ isLoading: false, hasFetched: true });
    }
  },

  receiveNotification: (notif) => {
    const existing = get().notifications;
    const isDuplicate =
      notif.id > 0 && existing.some((item) => item.id === notif.id);
    if (isDuplicate) {
      return false;
    }

    const nextList = [notif, ...existing].slice(0, MAX_NOTIFICATIONS);
    set({
      notifications: nextList,
      unreadCount: countUnread(nextList),
    });
    return true;
  },

  markAsRead: async (id) => {
    const prev = get().notifications;
    const target = prev.find((n) => n.id === id);
    if (!target || target.is_read) return;

    const updated = prev.map((n) =>
      n.id === id ? { ...n, is_read: true } : n
    );
    set({
      notifications: updated,
      unreadCount: countUnread(updated),
    });

    try {
      await apiClient.patch(`/api/notifications/${id}/read`);
    } catch {
      // Keep optimistic state if offline
    }
  },

  markAllAsRead: async () => {
    const prev = get().notifications;
    if (prev.every((n) => n.is_read)) return;

    const updated = prev.map((n) => ({ ...n, is_read: true }));
    set({
      notifications: updated,
      unreadCount: 0,
    });

    try {
      await apiClient.patch("/api/notifications/read-all");
    } catch {
      // Keep optimistic state if offline
    }
  },

  deleteNotification: async (id) => {
    const updated = get().notifications.filter((n) => n.id !== id);
    set({
      notifications: updated,
      unreadCount: countUnread(updated),
    });

    try {
      await apiClient.delete(`/api/notifications/${id}`);
    } catch {
      // Keep optimistic state if offline
    }
  },

  clearAll: async () => {
    set({ notifications: [], unreadCount: 0 });
    try {
      await apiClient.delete("/api/notifications");
    } catch {
      // Keep optimistic state if offline
    }
  },

  applyReadSync: (id, all) => {
    const prev = get().notifications;
    const updated = all
      ? prev.map((n) => ({ ...n, is_read: true }))
      : prev.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    set({
      notifications: updated,
      unreadCount: countUnread(updated),
    });
  },

  applyDeleteSync: (id) => {
    const updated = get().notifications.filter((n) => n.id !== id);
    set({
      notifications: updated,
      unreadCount: countUnread(updated),
    });
  },

  applyClearSync: () => {
    set({ notifications: [], unreadCount: 0 });
  },
}));
