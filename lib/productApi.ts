import { API_BASE_URL, apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";
import type {
  GenderCategory,
  PaginatedProductsResponse,
  Product,
  ProductCategory,
  ProductFilterParams,
  ProductStatus,
} from "@/types/product";

export const PRODUCT_API_ENDPOINT = "/api/product";

export interface ApiProductItem {
  id: number | string;
  name: string;
  price: number;
  in_stock?: boolean;
  inStock?: boolean;
  created_at?: string;
  updated_at?: string;
  slug?: string;
  tagline?: string;
  description?: string;
  original_price?: number | null;
  originalPrice?: number;
  category?: string;
  category_name?: string;
  categoryName?: string;
  gender?: string;
  thumbnail?: string;
  image?: string;
  images?: string[];
  sku?: string;
  stock?: number;
  rating?: number;
  review_count?: number;
  reviewCount?: number;
  temperature_rating?: string;
  waterproof_rating?: string;
  insulation?: string;
  is_featured?: boolean;
  isFeatured?: boolean;
  is_new_arrival?: boolean;
  isNewArrival?: boolean;
  is_best_seller?: boolean;
  isBestSeller?: boolean;
  status?: string;
}

export interface ApiProductListResponse {
  success?: boolean;
  count?: number;
  total?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
  data?: ApiProductItem[];
  items?: ApiProductItem[];
  products?: ApiProductItem[];
}

export interface ProductApiResult {
  products: Product[];
  total: number;
  count: number;
  raw: ApiProductItem[];
}

export interface CreateApiProductInput {
  name: string;
  price: number;
  in_stock: boolean;
  description?: string;
  category?: string;
  gender?: string;
  thumbnail?: string;
  thumbnail_file?: File | null;
  sku?: string | null;
  stock?: number;
  original_price?: number | null;
  is_new_arrival?: boolean;
  is_featured?: boolean;
  is_best_seller?: boolean;
  status?: ProductStatus;
}

const VALID_CATEGORIES: ProductCategory[] = [
  "men",
  "women",
  "kids",
  "unisex",
  "parkas-down",
  "technical-shells",
  "knitwear-cashmere",
  "ski-snowboard",
  "thermal-boots",
  "accessories",
];

const VALID_GENDERS: GenderCategory[] = ["men", "women", "kids", "unisex"];

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  men: "Men",
  women: "Women",
  kids: "Kids",
  unisex: "Unisex",
  "parkas-down": "Parkas & Down",
  "technical-shells": "Technical Shells",
  "knitwear-cashmere": "Knitwear & Cashmere",
  "ski-snowboard": "Ski & Snowboard",
  "thermal-boots": "Thermal Boots",
  accessories: "Accessories",
};

const CURATED_FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=1200&h=900&fit=crop&crop=center&q=85&auto=format", // Keyboard
  "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=1200&h=900&fit=crop&crop=center&q=85&auto=format", // Mouse
  "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200&h=900&fit=crop&crop=center&q=85&auto=format", // Monitor
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=900&fit=crop&crop=center&q=85&auto=format", // Headphones
  "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=1200&h=900&fit=crop&crop=center&q=85&auto=format", // SSD / Storage
];

function resolveImageUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return `${API_BASE_URL}/${trimmed}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function resolveFallbackImage(name: string, index: number): string {
  const lower = name.toLowerCase();
  if (lower.includes("keyboard")) return CURATED_FALLBACK_IMAGES[0];
  if (lower.includes("mouse")) return CURATED_FALLBACK_IMAGES[1];
  if (lower.includes("monitor") || lower.includes("display") || lower.includes("screen")) {
    return CURATED_FALLBACK_IMAGES[2];
  }
  if (lower.includes("headphone") || lower.includes("audio") || lower.includes("earbud")) {
    return CURATED_FALLBACK_IMAGES[3];
  }
  if (lower.includes("ssd") || lower.includes("drive") || lower.includes("storage")) {
    return CURATED_FALLBACK_IMAGES[4];
  }
  return CURATED_FALLBACK_IMAGES[index % CURATED_FALLBACK_IMAGES.length];
}

function normalizeCategory(raw?: string): ProductCategory {
  if (raw) {
    const cleaned = raw.toLowerCase().trim() as ProductCategory;
    if (VALID_CATEGORIES.includes(cleaned)) {
      return cleaned;
    }
  }
  return "accessories";
}

function normalizeGender(raw?: string): GenderCategory {
  if (raw) {
    const cleaned = raw.toLowerCase().trim() as GenderCategory;
    if (VALID_GENDERS.includes(cleaned)) {
      return cleaned;
    }
  }
  return "unisex";
}

/**
 * Maps a raw Go Fiber `/api/product` record into the storefront `Product` shape.
 */
export function normalizeApiProduct(
  raw: ApiProductItem,
  index = 0
): Product {
  const idStr = String(raw.id);
  const safeName = raw.name?.trim() || `Product #${idStr}`;
  const slugBase = slugify(safeName) || "product";
  const slug = raw.slug?.trim() || `${slugBase}-${idStr}`;
  const numericPrice = Number.isFinite(Number(raw.price)) ? Number(raw.price) : 0;
  const rawOriginal = raw.original_price ?? raw.originalPrice;
  const originalPrice =
    rawOriginal !== undefined && rawOriginal !== null && Number(rawOriginal) > numericPrice
      ? Number(rawOriginal)
      : undefined;

  const inStock =
    typeof raw.in_stock === "boolean"
      ? raw.in_stock
      : typeof raw.inStock === "boolean"
      ? raw.inStock
      : true;

  const stockCount =
    typeof raw.stock === "number" && Number.isFinite(raw.stock)
      ? Math.max(0, raw.stock)
      : inStock
      ? 24
      : 0;

  const category = normalizeCategory(raw.category);
  const categoryName =
    raw.category_name?.trim() ||
    raw.categoryName?.trim() ||
    CATEGORY_LABELS[category] ||
    "Store Catalog";

  const gender = normalizeGender(raw.gender);
  const fallbackImage = resolveFallbackImage(safeName, index);
  const primaryImage =
    resolveImageUrl(raw.thumbnail) ||
    resolveImageUrl(raw.image) ||
    fallbackImage;
  const normalizedImages = Array.isArray(raw.images)
    ? raw.images
        .map((img) => resolveImageUrl(img))
        .filter((img): img is string => Boolean(img))
    : [];
  const images =
    normalizedImages.length > 0 ? normalizedImages : [primaryImage];

  const sku = raw.sku?.trim() || `PRD-${idStr.padStart(4, "0")}`;
  const defaultColor = { name: "Obsidian Black", hex: "#111827" };
  const secondaryColor = { name: "Slate Silver", hex: "#64748b" };

  const numericId = Number(raw.id);
  const rawStatus = raw.status?.toLowerCase().trim();
  const status: ProductStatus =
    rawStatus === "pending" || rawStatus === "active" || rawStatus === "rejected"
      ? rawStatus
      : Number.isFinite(numericId) && numericId > 5
      ? "pending"
      : "active";

  return {
    id: idStr,
    slug,
    name: safeName,
    tagline:
      raw.tagline?.trim() ||
      (inStock
        ? "In stock & ready for dispatch from Premium Corner"
        : "Currently out of stock"),
    description:
      raw.description?.trim() ||
      `${safeName} — sourced directly from our live catalog API with verified quality assurance and express nationwide delivery.`,
    price: numericPrice,
    originalPrice,
    category,
    categoryName,
    gender,
    images,
    thumbnail: primaryImage,
    rating:
      typeof raw.rating === "number" && Number.isFinite(raw.rating)
        ? raw.rating
        : 4.8,
    reviewCount:
      typeof raw.review_count === "number"
        ? raw.review_count
        : typeof raw.reviewCount === "number"
        ? raw.reviewCount
        : 18 + ((index * 7) % 40),
    temperatureRating: raw.temperature_rating?.trim() || "",
    waterproofRating: raw.waterproof_rating?.trim() || "Standard Protection",
    insulation: raw.insulation?.trim() || "Premium Grade Build",
    fit: "Regular",
    features: [
      "Live inventory synced directly with backend catalog",
      "Quality-checked before dispatch",
      "Backed by Premium Corner warranty & support",
    ],
    materials: ["Certified premium-grade components & finish"],
    careInstructions: [
      "Store in a clean, dry environment",
      "Wipe gently with a soft dry microfiber cloth",
    ],
    variants: [
      {
        id: `${idStr}-s-default`,
        size: "S",
        colorName: defaultColor.name,
        colorHex: defaultColor.hex,
        stock: Math.max(0, Math.floor(stockCount / 3)),
        sku: `${sku}-S`,
      },
      {
        id: `${idStr}-m-default`,
        size: "M",
        colorName: defaultColor.name,
        colorHex: defaultColor.hex,
        stock: Math.max(0, Math.ceil(stockCount / 2)),
        sku: `${sku}-M`,
      },
      {
        id: `${idStr}-l-default`,
        size: "L",
        colorName: secondaryColor.name,
        colorHex: secondaryColor.hex,
        stock: Math.max(0, stockCount - Math.floor(stockCount / 3) - Math.ceil(stockCount / 2)),
        sku: `${sku}-L`,
      },
    ],
    availableColors: [defaultColor, secondaryColor],
    availableSizes: ["S", "M", "L"],
    isNewArrival: raw.is_new_arrival ?? raw.isNewArrival ?? true,
    isBestSeller: raw.is_best_seller ?? raw.isBestSeller ?? index < 2,
    isFeatured: raw.is_featured ?? raw.isFeatured ?? true,
    inStock,
    status,
    sku,
  };
}

function extractProductList(
  payload: ApiProductListResponse | ApiProductItem[]
): { items: ApiProductItem[]; total: number; count: number } {
  if (Array.isArray(payload)) {
    return { items: payload, total: payload.length, count: payload.length };
  }
  const items = payload.data ?? payload.items ?? payload.products ?? [];
  const count = typeof payload.count === "number" ? payload.count : items.length;
  const total = typeof payload.total === "number" ? payload.total : count;
  return { items, total, count };
}

/**
 * Fetch all products from Go Fiber `GET /api/product`
 */
export async function getProductsApi(options?: {
  signal?: AbortSignal;
}): Promise<ProductApiResult> {
  const payload = await apiGet<ApiProductListResponse | ApiProductItem[]>(
    PRODUCT_API_ENDPOINT,
    { signal: options?.signal }
  );

  const { items, total, count } = extractProductList(payload);
  const products = items.map((item, idx) => normalizeApiProduct(item, idx));

  return {
    products,
    total,
    count,
    raw: items,
  };
}

/**
 * Fetch a single product from Go Fiber `GET /api/product/:id`
 */
export async function getProductByIdApi(
  id: string | number,
  options?: { signal?: AbortSignal }
): Promise<Product | null> {
  const payload = await apiGet<ApiProductItem | { data?: ApiProductItem }>(
    `${PRODUCT_API_ENDPOINT}/${encodeURIComponent(String(id))}`,
    { signal: options?.signal }
  );

  if (!payload) return null;

  const rawItem =
    "data" in payload && payload.data && typeof payload.data === "object"
      ? payload.data
      : (payload as ApiProductItem);

  if (!rawItem || rawItem.id === undefined) return null;
  return normalizeApiProduct(rawItem, 0);
}

/**
 * Resolve a product by slug (e.g. `mechanical-keyboard-1`) or ID (`1`)
 */
export async function getProductBySlugOrIdApi(
  slugOrId: string,
  options?: { signal?: AbortSignal }
): Promise<Product | null> {
  const trimmed = slugOrId.trim();
  if (!trimmed) return null;

  // Extract trailing numeric ID from slug like "mechanical-keyboard-1" or raw "1"
  const idMatch = trimmed.match(/(?:^|-)(\d+)$/);
  if (idMatch) {
    try {
      const byId = await getProductByIdApi(idMatch[1], options);
      if (byId) return byId;
    } catch {
      // Fall through to full list scan
    }
  }

  const { products } = await getProductsApi(options);
  return (
    products.find(
      (item) =>
        item.slug === trimmed ||
        item.id === trimmed ||
        (idMatch ? item.id === idMatch[1] : false)
    ) ?? null
  );
}

/**
 * Create a product via Go Fiber `POST /api/product`
 */
export async function createProductApi(
  input: CreateApiProductInput
): Promise<Product> {
  let requestBody: unknown;

  if (input.thumbnail_file) {
    const formData = new FormData();
    formData.append("name", input.name);
    formData.append("price", String(input.price));
    formData.append("in_stock", String(input.in_stock));
    if (input.stock !== undefined) formData.append("stock", String(input.stock));
    if (input.category) formData.append("category", input.category);
    if (input.description) formData.append("description", input.description);
    formData.append("status", input.status ?? "pending");
    formData.append("thumbnail", input.thumbnail_file);
    requestBody = formData;
  } else {
    requestBody = {
      name: input.name,
      price: input.price,
      in_stock: input.in_stock,
      ...(input.description ? { description: input.description } : {}),
      ...(input.category ? { category: input.category } : {}),
      ...(input.gender ? { gender: input.gender } : {}),
      ...(input.thumbnail ? { thumbnail: input.thumbnail } : {}),
      ...(input.sku ? { sku: input.sku } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {}),
      ...(input.original_price !== undefined && input.original_price !== null
        ? { original_price: input.original_price }
        : {}),
      status: input.status ?? "pending",
    };
  }

  const payload = await apiPost<ApiProductItem | { data?: ApiProductItem }>(
    PRODUCT_API_ENDPOINT,
    requestBody
  );

  const rawItem =
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload.data
      ? payload.data
      : (payload as ApiProductItem);

  return normalizeApiProduct(
    {
      ...rawItem,
      id: rawItem?.id ?? Date.now(),
      name: rawItem?.name ?? input.name,
      price: rawItem?.price ?? input.price,
      in_stock: rawItem?.in_stock ?? input.in_stock,
      description: rawItem?.description ?? input.description,
      category: rawItem?.category ?? input.category,
      gender: rawItem?.gender ?? input.gender,
      thumbnail: rawItem?.thumbnail ?? input.thumbnail,
      sku: rawItem?.sku ?? input.sku ?? undefined,
      stock: rawItem?.stock ?? input.stock,
      original_price: rawItem?.original_price ?? input.original_price,
      is_new_arrival: input.is_new_arrival,
      is_featured: input.is_featured,
      is_best_seller: input.is_best_seller,
      status: rawItem?.status ?? input.status ?? "pending",
    },
    0
  );
}

/**
 * Update a product's status (or fields) via Go Fiber `PATCH /api/product/:id`
 */
export async function updateProductStatusApi(
  id: string | number,
  status: ProductStatus
): Promise<Product> {
  const payload = await apiPatch<ApiProductItem | { data?: ApiProductItem }>(
    `${PRODUCT_API_ENDPOINT}/${encodeURIComponent(String(id))}`,
    { status }
  );

  const rawItem =
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload.data
      ? payload.data
      : (payload as ApiProductItem);

  return normalizeApiProduct(
    {
      ...rawItem,
      id: rawItem?.id ?? id,
      status: rawItem?.status ?? status,
    },
    0
  );
}

/**
 * Delete a product via Go Fiber `DELETE /api/product/:id`
 */
export async function deleteProductApi(id: string | number): Promise<void> {
  await apiDelete(`${PRODUCT_API_ENDPOINT}/${encodeURIComponent(String(id))}`);
}

/**
 * Client-side filter, search, sort & pagination helper for `/api/product` results
 */
export function filterAndSortProducts(
  source: Product[],
  params?: ProductFilterParams
): PaginatedProductsResponse {
  let items = [...source];

  if (params?.category && params.category !== "all") {
    items = items.filter(
      (p) => p.category === params.category || p.gender === params.category
    );
  }

  if (params?.gender && params.gender !== "all") {
    items = items.filter(
      (p) => p.gender === params.gender || p.gender === "unisex"
    );
  }

  if (params?.minPrice !== undefined) {
    items = items.filter((p) => p.price >= (params.minPrice ?? 0));
  }

  if (params?.maxPrice !== undefined) {
    items = items.filter((p) => p.price <= (params.maxPrice ?? Infinity));
  }

  if (params?.search && params.search.trim() !== "") {
    const query = params.search.toLowerCase().trim();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.categoryName.toLowerCase().includes(query) ||
        p.tagline.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query)
    );
  }

  if (params?.inStockOnly) {
    items = items.filter((p) => p.inStock);
  }

  if (params?.sortBy) {
    switch (params.sortBy) {
      case "price-asc":
        items.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        items.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        items.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        items.sort(
          (a, b) =>
            (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0) ||
            Number(b.id) - Number(a.id)
        );
        break;
      default:
        items.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
    }
  }

  const page = params?.page || 1;
  const limit = params?.limit || Math.max(items.length, 12);
  const startIndex = (page - 1) * limit;
  const paginatedItems = items.slice(startIndex, startIndex + limit);

  return {
    items: paginatedItems,
    total: items.length,
    page,
    limit,
    totalPages: Math.ceil(items.length / limit) || 1,
  };
}
