export type GenderCategory = "men" | "women" | "kids" | "unisex";

export type ProductStatus = "pending" | "active" | "rejected";

export type ProductCategory =
  | GenderCategory
  | "parkas-down"
  | "technical-shells"
  | "knitwear-cashmere"
  | "ski-snowboard"
  | "thermal-boots"
  | "accessories";

export interface ProductVariant {
  id: string;
  size: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  colorName: string;
  colorHex: string;
  stock: number;
  sku: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  location?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: ProductCategory;
  categoryName: string;
  gender: GenderCategory;
  images: string[];
  thumbnail: string;
  rating: number;
  reviewCount: number;
  temperatureRating: string; // e.g. "-30°C / -22°F"
  waterproofRating: string; // e.g. "28,000mm GORE-TEX Pro"
  insulation: string; // e.g. "900-Fill European Goose Down"
  fit: "Regular" | "Slim Alpine" | "Relaxed Oversized";
  features: string[];
  materials: string[];
  careInstructions: string[];
  variants: ProductVariant[];
  availableColors: { name: string; hex: string }[];
  availableSizes: ("XS" | "S" | "M" | "L" | "XL" | "XXL")[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  inStock: boolean;
  status?: ProductStatus;
  sku: string;
  weight?: string; // e.g. "780g"
}

export interface ProductFilterParams {
  category?: ProductCategory | "all";
  gender?: GenderCategory | "all";
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  temperatureRange?: string;
  inStockOnly?: boolean;
  sortBy?: "featured" | "price-asc" | "price-desc" | "rating" | "newest";
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedProductsResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
