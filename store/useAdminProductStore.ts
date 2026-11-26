"use client";

import { create } from "zustand";
import { MOCK_PRODUCTS } from "@/data/mockProducts";
import { Product, ProductCategory } from "@/types/product";
import type { ProductPayload } from "@/components/admin/forms/AddProductForm";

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

interface AdminProductState {
  products: Product[];
  addProduct: (payload: ProductPayload) => Product;
}

export const useAdminProductStore = create<AdminProductState>((set) => ({
  products: MOCK_PRODUCTS,
  addProduct: (payload) => {
    const id = `prod-${Date.now()}`;
    const slug =
      payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || id;
    const sku =
      payload.sku || `NRD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newProduct: Product = {
      id,
      slug,
      name: payload.name,
      tagline: payload.description.slice(0, 90) || "Alpine engineered garment",
      description: payload.description || "Engineered for sub-zero expeditions.",
      price: payload.price,
      originalPrice: payload.original_price ?? undefined,
      category: payload.category,
      categoryName: CATEGORY_LABELS[payload.category] || payload.category,
      gender: payload.gender,
      images: [payload.thumbnail],
      thumbnail: payload.thumbnail,
      rating: 5.0,
      reviewCount: 0,
      temperatureRating: "-30°C / -22°F",
      waterproofRating: "28,000mm GORE-TEX Pro",
      insulation: "900-Fill European Goose Down",
      fit: "Regular",
      features: ["Sub-zero thermal insulation", "Weatherproof alpine shell"],
      materials: ["Recycled Ripstop Nylon", "Certified Goose Down"],
      careInstructions: ["Machine wash cold delicate"],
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
      isNewArrival: payload.is_new_arrival,
      isFeatured: payload.is_featured,
      isBestSeller: payload.is_best_seller,
      inStock: payload.in_stock,
      sku,
    };

    set((state) => ({
      products: [newProduct, ...state.products],
    }));

    return newProduct;
  },
}));
