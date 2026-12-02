"use client";

import { create } from "zustand";
import { MOCK_PRODUCTS } from "@/data/mockProducts";
import { Product, ProductCategory, ProductStatus } from "@/types/product";
import type { ProductPayload } from "@/components/admin/forms/AddProductForm";

const STORAGE_KEY = "admin_added_products_v1";

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  "parkas-down": "Parkas & Down",
  "technical-shells": "Technical Shells",
  "knitwear-cashmere": "Knitwear & Cashmere",
  "ski-snowboard": "Ski & Snowboard",
  "thermal-boots": "Thermal Boots",
  accessories: "Accessories",
  men: "Men",
  women: "Women",
  kids: "Kids",
  unisex: "Unisex",
};

function readAddedProducts(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Product[]) : [];
  } catch {
    return [];
  }
}

function writeAddedProducts(items: Product[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors (e.g. very large base64 images)
  }
}

interface AdminProductState {
  products: Product[];
  addedProducts: Product[];
  hydrated: boolean;
  hydrateAddedProducts: () => void;
  addProduct: (
    payload: ProductPayload,
    options?: { id?: string; status?: ProductStatus }
  ) => Product;
  updateProductStatus: (id: string, status: ProductStatus) => void;
  removeProduct: (id: string) => void;
}

export const useAdminProductStore = create<AdminProductState>((set, get) => ({
  products: MOCK_PRODUCTS,
  addedProducts: [],
  hydrated: false,

  hydrateAddedProducts: () => {
    if (get().hydrated) return;
    const stored = readAddedProducts();
    if (stored.length > 0) {
      const storedIds = new Set(stored.map((item) => item.id));
      const base = MOCK_PRODUCTS.filter((item) => !storedIds.has(item.id));
      set({
        addedProducts: stored,
        products: [...stored, ...base],
        hydrated: true,
      });
    } else {
      set({ hydrated: true });
    }
  },

  addProduct: (payload, options) => {
    const id = options?.id ? String(options.id) : `prod-${Date.now()}`;
    const status: ProductStatus = options?.status ?? "pending";
    const slugBase = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = slugBase ? `${slugBase}-${id}` : id;
    const sku = `PRD-${id.padStart(4, "0")}`;

    const newProduct: Product = {
      id,
      slug,
      name: payload.name,
      tagline: payload.description.slice(0, 90) || "Alpine engineered garment",
      description:
        payload.description || "Engineered for sub-zero expeditions.",
      price: payload.price,
      category: payload.category,
      categoryName: CATEGORY_LABELS[payload.category] || payload.category,
      gender: "unisex",
      images: [payload.thumbnail],
      thumbnail: payload.thumbnail,
      rating: 5.0,
      reviewCount: 0,
      temperatureRating: "",
      waterproofRating: "Standard Protection",
      insulation: "Premium Grade Build",
      fit: "Regular",
      features: ["Submitted via Admin Product Form"],
      materials: ["Certified materials"],
      careInstructions: ["Standard care"],
      variants: [
        {
          id: `${id}-m-default`,
          size: "M",
          colorName: "Obsidian Black",
          colorHex: "#111827",
          stock: payload.stock,
          sku: `${sku}-M`,
        },
      ],
      availableColors: [{ name: "Obsidian Black", hex: "#111827" }],
      availableSizes: ["S", "M", "L", "XL"],
      inStock: payload.in_stock,
      status,
      sku,
    };

    set((state) => {
      const existingStored =
        state.addedProducts.length > 0
          ? state.addedProducts
          : readAddedProducts();
      const nextAdded = [
        newProduct,
        ...existingStored.filter((item) => item.id !== newProduct.id),
      ];
      writeAddedProducts(nextAdded);
      const nextProducts = [
        newProduct,
        ...state.products.filter((item) => item.id !== newProduct.id),
      ];
      return {
        addedProducts: nextAdded,
        products: nextProducts,
        hydrated: true,
      };
    });

    return newProduct;
  },

  updateProductStatus: (id, status) => {
    set((state) => {
      const nextAdded = state.addedProducts.map((item) =>
        item.id === id ? { ...item, status } : item
      );
      writeAddedProducts(nextAdded);
      const nextProducts = state.products.map((item) =>
        item.id === id ? { ...item, status } : item
      );
      return {
        addedProducts: nextAdded,
        products: nextProducts,
      };
    });
  },

  removeProduct: (id) => {
    set((state) => {
      const nextAdded = state.addedProducts.filter((item) => item.id !== id);
      writeAddedProducts(nextAdded);
      const nextProducts = state.products.filter((item) => item.id !== id);
      return {
        addedProducts: nextAdded,
        products: nextProducts,
      };
    });
  },
}));
