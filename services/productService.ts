import apiClient from "./apiClient";
import { Product, ProductFilterParams, PaginatedProductsResponse } from "@/types/product";
import { MOCK_PRODUCTS, CATEGORIES } from "@/data/mockProducts";

export const productService = {
  /**
   * Fetch filtered and paginated products
   */
  async getProducts(params?: ProductFilterParams): Promise<PaginatedProductsResponse> {
    try {
      const response = await apiClient.get<PaginatedProductsResponse>("/products", {
        params,
      });
      return response.data;
    } catch {
      // Fallback: apply client-side filtering on mock data when backend is not yet running
      let items = [...MOCK_PRODUCTS];

      if (params?.category && params.category !== "all") {
        items = items.filter((p) => p.category === params.category);
      }

      if (params?.gender && params.gender !== "all") {
        items = items.filter(
          (p) => p.gender === params.gender || p.gender === "kids"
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
            p.tagline.toLowerCase().includes(query)
        );
      }

      if (params?.inStockOnly) {
        items = items.filter((p) => p.inStock);
      }

      // Sorting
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
            items.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
            break;
          default:
            // "featured" default
            items.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
            break;
        }
      }

      const page = params?.page || 1;
      const limit = params?.limit || 12;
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
  },

  /**
   * Get single product by slug
   */
  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      const response = await apiClient.get<Product>(`/products/${slug}`);
      return response.data;
    } catch {
      const found = MOCK_PRODUCTS.find((p) => p.slug === slug);
      return found || null;
    }
  },

  /**
   * Get single product by ID
   */
  async getProductById(id: string): Promise<Product | null> {
    try {
      const response = await apiClient.get<Product>(`/products/id/${id}`);
      return response.data;
    } catch {
      const found = MOCK_PRODUCTS.find((p) => p.id === id);
      return found || null;
    }
  },

  /**
   * Get all product categories
   */
  async getCategories() {
    try {
      const response = await apiClient.get("/categories");
      return response.data;
    } catch {
      return CATEGORIES;
    }
  },

  /**
   * Get featured products for homepage
   */
  async getFeaturedProducts(): Promise<Product[]> {
    try {
      const response = await apiClient.get<Product[]>("/products/featured");
      return response.data;
    } catch {
      return MOCK_PRODUCTS.filter((p) => p.isFeatured);
    }
  },

  /**
   * Get related products based on category
   */
  async getRelatedProducts(currentSlug: string, category: string): Promise<Product[]> {
    try {
      const response = await apiClient.get<Product[]>(`/products/${currentSlug}/related`);
      return response.data;
    } catch {
      return MOCK_PRODUCTS.filter(
        (p) => p.slug !== currentSlug && (p.category === category || p.isFeatured)
      ).slice(0, 4);
    }
  },
};
