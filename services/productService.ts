import {
  filterAndSortProducts,
  getProductByIdApi,
  getProductBySlugOrIdApi,
  getProductsApi,
} from "@/lib/productApi";
import {
  Product,
  ProductFilterParams,
  PaginatedProductsResponse,
} from "@/types/product";
import { MOCK_PRODUCTS, CATEGORIES } from "@/data/mockProducts";

export const productService = {
  /**
   * Fetch filtered and paginated products from Go Fiber `/api/product`
   */
  async getProducts(
    params?: ProductFilterParams
  ): Promise<PaginatedProductsResponse> {
    try {
      const { products } = await getProductsApi();
      return filterAndSortProducts(products, params);
    } catch {
      // Fallback: apply client-side filtering on mock data when backend is unreachable
      return filterAndSortProducts(MOCK_PRODUCTS, params);
    }
  },

  /**
   * Get single product by slug or ID from `/api/product`
   */
  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      const found = await getProductBySlugOrIdApi(slug);
      if (found) return found;
    } catch {
      // Fallback to mock catalog
    }
    return MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
  },

  /**
   * Get single product by ID from `/api/product/:id`
   */
  async getProductById(id: string): Promise<Product | null> {
    try {
      const found = await getProductByIdApi(id);
      if (found) return found;
    } catch {
      // Fallback to mock catalog
    }
    return MOCK_PRODUCTS.find((p) => p.id === id) || null;
  },

  /**
   * Get all product categories
   */
  async getCategories() {
    return CATEGORIES;
  },

  /**
   * Get featured products for homepage
   */
  async getFeaturedProducts(): Promise<Product[]> {
    try {
      const { products } = await getProductsApi();
      if (products.length > 0) {
        const featured = products.filter((p) => p.isFeatured);
        return featured.length > 0 ? featured : products;
      }
    } catch {
      // Fallback to mock catalog if backend is offline (e.g., during static build)
    }
    return MOCK_PRODUCTS.filter((p) => p.isFeatured);
  },

  /**
   * Get related products based on category or live catalog
   */
  async getRelatedProducts(
    currentSlug: string,
    category: string
  ): Promise<Product[]> {
    try {
      const { products } = await getProductsApi();
      const related = products.filter((p) => p.slug !== currentSlug);
      if (related.length > 0) {
        return related.slice(0, 4);
      }
    } catch {
      // Fallback to mock catalog
    }
    return MOCK_PRODUCTS.filter(
      (p) =>
        p.slug !== currentSlug && (p.category === category || p.isFeatured)
    ).slice(0, 4);
  },
};
