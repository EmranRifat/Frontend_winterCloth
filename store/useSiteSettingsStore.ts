"use client";

import { create } from "zustand";
import type { Locale } from "@/i18n/config";

export const SITE_SETTINGS_STORAGE_KEY = "pc_site_settings_v1";
export const SITE_PREFS_COOKIE = "pc_store_prefs";
const IDB_NAME = "pc_site_settings_db";
const IDB_STORE = "kv";
const IDB_KEY = "site_settings_v1";
const BROADCAST_CHANNEL_NAME = "pc_site_settings_sync";

export const DEFAULT_HERO_IMAGES: string[] = [
  "/assets/banner_img.jpeg",
  "/assets/banner2_img.jpeg",
  "/assets/banner3_img.jpeg",
];

export interface HeroSettings {
  images: string[];
  badge: string;
  titleStart: string;
  titleAccent: string;
  titleEnd: string;
  description: string;
  shopCta: string;
  contactCta: string;
  swiperTag: string;
  swiperHeadline: string;
  highlight1Title: string;
  highlight1Sub: string;
  highlight2Title: string;
  highlight2Sub: string;
  highlight3Title: string;
  highlight3Sub: string;
  highlight4Title: string;
  highlight4Sub: string;
}

export interface OrderMandatorySettings {
  requireLastName: boolean;
  requireEmail: boolean;
  requirePhone: boolean;
  requireAddress: boolean;
  requireCity: boolean;
  requireState: boolean;
  requirePostalCode: boolean;
  requireOrderNotes: boolean;
  minOrderAmount: number;
  enableCod: boolean;
  codNote: string;
}

export interface FooterSettings {
  brandName: string;
  manifesto: string;
  showPillars: boolean;
  pillar1Title: string;
  pillar1Desc: string;
  pillar2Title: string;
  pillar2Desc: string;
  pillar3Title: string;
  pillar3Desc: string;
  pillar4Title: string;
  pillar4Desc: string;
  showNewsletter: boolean;
  dispatchTitle: string;
  dispatchDesc: string;
  showContactInfo: boolean;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  col1Title: string;
  col2Title: string;
  col3Title: string;
  copyright: string;
  bottomBadge: string;
}

export interface SiteSettings {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  storeAddress: string;
  defaultLang: Locale;
  currency: string;
  freeShippingMin: number;
  flatShippingFee: number;
  taxRate: number;
  notifyNewOrder: boolean;
  notifyLowStock: boolean;
  hero: HeroSettings;
  order: OrderMandatorySettings;
  footer: FooterSettings;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  storeName: "Premium Corner",
  supportEmail: "support@premiumcorner.com",
  supportPhone: "01738435502",
  storeAddress: "Gulshan-2, Dhaka 1212, Bangladesh",
  defaultLang: "bn",
  currency: "USD ($)",
  freeShippingMin: 250,
  flatShippingFee: 25,
  taxRate: 8.25,
  notifyNewOrder: true,
  notifyLowStock: true,
  hero: {
    images: [...DEFAULT_HERO_IMAGES],
    badge: "",
    titleStart: "",
    titleAccent: "",
    titleEnd: "",
    description: "",
    shopCta: "",
    contactCta: "",
    swiperTag: "",
    swiperHeadline: "",
    highlight1Title: "",
    highlight1Sub: "",
    highlight2Title: "",
    highlight2Sub: "",
    highlight3Title: "",
    highlight3Sub: "",
    highlight4Title: "",
    highlight4Sub: "",
  },
  order: {
    requireLastName: true,
    requireEmail: true,
    requirePhone: true,
    requireAddress: true,
    requireCity: true,
    requireState: true,
    requirePostalCode: true,
    requireOrderNotes: false,
    minOrderAmount: 0,
    enableCod: true,
    codNote: "Pay in cash directly to the courier when your order arrives.",
  },
  footer: {
    brandName: "Premium Corner",
    manifesto: "",
    showPillars: true,
    pillar1Title: "",
    pillar1Desc: "",
    pillar2Title: "",
    pillar2Desc: "",
    pillar3Title: "",
    pillar3Desc: "",
    pillar4Title: "",
    pillar4Desc: "",
    showNewsletter: true,
    dispatchTitle: "",
    dispatchDesc: "",
    showContactInfo: true,
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
    tiktokUrl: "",
    col1Title: "",
    col2Title: "",
    col3Title: "",
    copyright: "© 2026 Premium Corner. All rights reserved.",
    bottomBadge: "Cash on Delivery Available",
  },
};

function mergeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_SITE_SETTINGS;
  }
  const rawHero = raw.hero ?? ({} as Partial<HeroSettings>);
  const rawOrder = raw.order ?? ({} as Partial<OrderMandatorySettings>);
  const rawFooter = raw.footer ?? ({} as Partial<FooterSettings>);

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...raw,
    hero: {
      ...DEFAULT_SITE_SETTINGS.hero,
      ...rawHero,
      images:
        Array.isArray(rawHero.images) && rawHero.images.length > 0
          ? rawHero.images.filter(
              (img): img is string => typeof img === "string" && img.trim().length > 0
            )
          : [...DEFAULT_HERO_IMAGES],
    },
    order: {
      ...DEFAULT_SITE_SETTINGS.order,
      ...rawOrder,
    },
    footer: {
      ...DEFAULT_SITE_SETTINGS.footer,
      ...rawFooter,
    },
  };
}

function readPrefsCookie(): Partial<SiteSettings> | null {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie
      .split(";")
      .map((row) => row.trim())
      .find((row) => row.startsWith(`${SITE_PREFS_COOKIE}=`));
    if (!match) return null;
    const rawVal = decodeURIComponent(match.split("=").slice(1).join("="));
    return JSON.parse(rawVal) as Partial<SiteSettings>;
  } catch {
    return null;
  }
}

function writePrefsCookie(settings: SiteSettings) {
  if (typeof document === "undefined") return;
  try {
    // Store lightweight settings (excluding large base64 hero images) in cookie (< 4KB)
    const compact = {
      storeName: settings.storeName,
      supportPhone: settings.supportPhone,
      currency: settings.currency,
      freeShippingMin: settings.freeShippingMin,
      flatShippingFee: settings.flatShippingFee,
      taxRate: settings.taxRate,
      order: settings.order,
    };
    document.cookie = `${SITE_PREFS_COOKIE}=${encodeURIComponent(
      JSON.stringify(compact)
    )}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  } catch {
    // Ignore cookie errors
  }
}

function openSettingsDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGetSettings(): Promise<SiteSettings | null> {
  const db = await openSettingsDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result as Partial<SiteSettings> | undefined;
        resolve(val ? mergeSettings(val) : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutSettings(settings: SiteSettings): Promise<boolean> {
  const db = await openSettingsDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(settings, IDB_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbClearSettings(): Promise<void> {
  const db = await openSettingsDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function readLocalOrCookieSettings(): SiteSettings | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
    if (raw) {
      return mergeSettings(JSON.parse(raw) as Partial<SiteSettings>);
    }
    const fromCookie = readPrefsCookie();
    if (fromCookie) {
      return mergeSettings(fromCookie);
    }
  } catch {
    // Fall back to null
  }
  return null;
}

function writeLocalSettings(settings: SiteSettings): boolean {
  if (typeof window === "undefined") return true;
  try {
    window.localStorage.setItem(
      SITE_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings)
    );
    return true;
  } catch {
    // Quota exceeded (e.g. multiple high-res uploaded images) — IndexedDB holds full copy
    return false;
  }
}

function notifyOtherTabs() {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return;
  }
  try {
    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.postMessage("updated");
    channel.close();
  } catch {
    // Ignore BroadcastChannel errors
  }
}

let listenersAttached = false;
let mutationVersion = 0;

interface SiteSettingsState {
  settings: SiteSettings;
  hydrated: boolean;
  hydrateSettings: () => void;
  saveSettings: (next: SiteSettings) => Promise<boolean>;
  resetSettings: () => Promise<void>;
}

export const useSiteSettingsStore = create<SiteSettingsState>((set, get) => ({
  settings: DEFAULT_SITE_SETTINGS,
  hydrated: false,

  hydrateSettings: () => {
    const syncNow = () => {
      const versionAtStart = mutationVersion;

      // 1. Immediate synchronous load from localStorage or cookie
      const syncLoaded = readLocalOrCookieSettings();
      if (syncLoaded) {
        const current = get().settings;
        if (!get().hydrated || JSON.stringify(syncLoaded) !== JSON.stringify(current)) {
          set({ settings: syncLoaded, hydrated: true });
        }
      } else if (!get().hydrated) {
        set({ hydrated: true });
      }

      // 2. Async load from IndexedDB (holds full uploaded hero images even beyond 5MB localStorage limit)
      void idbGetSettings().then((idbLoaded) => {
        if (versionAtStart !== mutationVersion) return;
        if (idbLoaded) {
          const current = get().settings;
          if (JSON.stringify(idbLoaded) !== JSON.stringify(current)) {
            set({ settings: idbLoaded, hydrated: true });
          }
        }
      });
    };

    syncNow();

    if (typeof window !== "undefined" && !listenersAttached) {
      listenersAttached = true;
      window.addEventListener("storage", (event) => {
        if (event.key === SITE_SETTINGS_STORAGE_KEY || event.key === null) {
          syncNow();
        }
      });
      if (typeof BroadcastChannel !== "undefined") {
        try {
          const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
          channel.onmessage = () => {
            syncNow();
          };
        } catch {
          // Ignore BroadcastChannel errors
        }
      }
    }
  },

  saveSettings: async (next) => {
    mutationVersion += 1;
    const merged = mergeSettings(next);

    // Update UI immediately
    set({ settings: merged, hydrated: true });

    // Persist to cookie (lightweight prefs), localStorage (fast sync), and IndexedDB (large uploaded images)
    writePrefsCookie(merged);
    const savedLocal = writeLocalSettings(merged);
    const savedIdb = await idbPutSettings(merged);

    notifyOtherTabs();
    return savedLocal || savedIdb;
  },

  resetSettings: async () => {
    mutationVersion += 1;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(SITE_SETTINGS_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    if (typeof document !== "undefined") {
      document.cookie = `${SITE_PREFS_COOKIE}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax`;
    }
    await idbClearSettings();
    set({ settings: DEFAULT_SITE_SETTINGS, hydrated: true });
    notifyOtherTabs();
  },
}));
