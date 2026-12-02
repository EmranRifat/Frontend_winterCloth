"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  filterAndSortProducts,
  getProductBySlugOrIdApi,
  getProductsApi,
} from "@/lib/productApi";
import type { Product, ProductFilterParams } from "@/types/product";

export interface UseProductsOptions {
  filters?: ProductFilterParams;
  initialProducts?: Product[];
  fallbackProducts?: Product[];
  enabled?: boolean;
}

export interface UseProductsReturn {
  products: Product[];
  allProducts: Product[];
  total: number;
  apiTotal: number;
  loading: boolean;
  error: string | null;
  isLiveApi: boolean;
  refetch: () => Promise<void>;
}

/**
 * React hook for fetching dynamic product data from `/api/product` via `lib/productApi.ts`.
 */
export function useProducts(
  options: UseProductsOptions = {}
): UseProductsReturn {
  const {
    filters,
    initialProducts = [],
    fallbackProducts,
    enabled = true,
  } = options;

  const [allProducts, setAllProducts] = useState<Product[]>(initialProducts);
  const [apiTotal, setApiTotal] = useState<number>(initialProducts.length);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [isLiveApi, setIsLiveApi] = useState<boolean>(false);

  const fallbackRef = useRef<Product[] | undefined>(fallbackProducts);
  useEffect(() => {
    fallbackRef.current = fallbackProducts;
  }, [fallbackProducts]);

  const abortRef = useRef<AbortController | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!enabled) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const result = await getProductsApi({ signal: controller.signal });
      if (controller.signal.aborted) return;

      setAllProducts(result.products);
      setApiTotal(result.total);
      setIsLiveApi(true);
    } catch (err) {
      if (controller.signal.aborted) return;

      const message =
        err instanceof Error ? err.message : "Failed to load products from API";
      setError(message);
      setIsLiveApi(false);

      if (fallbackRef.current && fallbackRef.current.length > 0) {
        setAllProducts(fallbackRef.current);
        setApiTotal(fallbackRef.current.length);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [enabled]);

  useEffect(() => {
    fetchProducts();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchProducts]);

  const filtered = useMemo(() => {
    if (!filters) {
      return {
        items: allProducts,
        total: allProducts.length,
      };
    }
    const result = filterAndSortProducts(allProducts, filters);
    return {
      items: result.items,
      total: result.total,
    };
  }, [allProducts, filters]);

  return {
    products: filtered.items,
    allProducts,
    total: filtered.total,
    apiTotal,
    loading,
    error,
    isLiveApi,
    refetch: fetchProducts,
  };
}

export interface UseProductReturn {
  product: Product | null;
  relatedProducts: Product[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * React hook for fetching a single dynamic product by slug or ID via `lib/productApi.ts`.
 */
export function useProduct(slugOrId: string): UseProductReturn {
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(slugOrId));
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const fetchSingle = useCallback(async () => {
    if (!slugOrId) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const [found, listResult] = await Promise.all([
        getProductBySlugOrIdApi(slugOrId, { signal: controller.signal }),
        getProductsApi({ signal: controller.signal }).catch(() => null),
      ]);

      if (controller.signal.aborted) return;

      setProduct(found);
      if (found && listResult) {
        setRelatedProducts(
          listResult.products
            .filter((item) => item.id !== found.id)
            .slice(0, 4)
        );
      } else {
        setRelatedProducts([]);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(
        err instanceof Error ? err.message : "Failed to load product details"
      );
      setProduct(null);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [slugOrId]);

  useEffect(() => {
    fetchSingle();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchSingle]);

  return {
    product,
    relatedProducts,
    loading,
    error,
    refetch: fetchSingle,
  };
}
