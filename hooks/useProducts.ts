"use client";

import { useMemo } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import {
  filterAndSortProducts,
  getProductBySlugOrIdApi,
  normalizeApiProduct,
  type ApiProductItem,
  type ApiProductListResponse,
  type CreateApiProductInput,
} from "@/lib/productApi";
import type { Product, ProductFilterParams } from "@/types/product";

export interface ProductsInfoResponse {
  status: "loading" | "success" | "failed";
  message: string;
  products_data: Product[];
  total: number;
  count: number;
  page: number;
  limit: number;
  total_pages: number;
  status_code: number;
}

export interface GetProductsParams {
  q?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export const initialProductsInfo: ProductsInfoResponse = {
  status: "loading",
  message: "Fetching products...",
  products_data: [],
  total: 0,
  count: 0,
  page: 1,
  limit: 20,
  total_pages: 1,
  status_code: 0,
};

// Async API call function for GET /api/product
export const getProductsData = async (
  token?: string,
  params?: GetProductsParams
): Promise<ProductsInfoResponse> => {
  const baseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080"
  ).replace(/\/+$/, "");

  const reqPage = params?.page && params.page > 0 ? params.page : 1;
  const reqLimit = params?.limit && params.limit > 0 ? params.limit : 20;

  const searchParams = new URLSearchParams();
  if (params?.q?.trim()) searchParams.set("q", params.q.trim());
  if (params?.status && params.status !== "all") {
    searchParams.set("status", params.status);
  }
  searchParams.set("page", String(reqPage));
  searchParams.set("limit", String(reqLimit));

  const queryString = searchParams.toString();
  const url = `${baseUrl}/api/product${queryString ? `?${queryString}` : ""}`;

  const authToken =
    token ??
    (typeof window !== "undefined"
      ? window.localStorage.getItem("auth_token") || ""
      : "");

  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const data: ApiProductListResponse | ApiProductItem[] | null = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      const errorMessage =
        response.status === 401
          ? "Unauthorized: Invalid token or expired session."
          : response.statusText || `Request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }
    console.log("fetch product>>>", data);
    if (!data) {
      return {
        ...initialProductsInfo,
        status: "failed",
        message: "No products available.",
        page: reqPage,
        limit: reqLimit,
        status_code: response.status,
      };
    }

    const rawItems = Array.isArray(data)
      ? data
      : data.data ?? data.items ?? data.products ?? [];

    const normalizedProducts = rawItems.map((item, idx) =>
      normalizeApiProduct(item, idx)
    );

    const count =
      !Array.isArray(data) && typeof data.count === "number"
        ? data.count
        : normalizedProducts.length;
    const total =
      !Array.isArray(data) && typeof data.total === "number"
        ? data.total
        : count;
    const page =
      !Array.isArray(data) && typeof data.page === "number"
        ? data.page
        : reqPage;
    const limit =
      !Array.isArray(data) && typeof data.limit === "number"
        ? data.limit
        : reqLimit;
    const totalPages =
      !Array.isArray(data) && typeof data.total_pages === "number"
        ? Math.max(1, data.total_pages)
        : Math.max(1, Math.ceil(total / limit));

    const finalProductsResponse: ProductsInfoResponse = {
      status: "success",
      message: "Products successfully fetched.",
      products_data: normalizedProducts,
      total,
      count,
      page,
      limit,
      total_pages: totalPages,
      status_code: response.status,
    };

    return finalProductsResponse;
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "An error occurred while fetching products.";
    console.error("Error fetching products:", message);
    return {
      ...initialProductsInfo,
      status: "failed",
      message,
      page: reqPage,
      limit: reqLimit,
      status_code: 0,
    };
  }
};

// Custom React Query Hook for GET /api/product
export const useGetProductsData = (
  token?: string,
  params?: GetProductsParams,
  enabled = true
): UseQueryResult<ProductsInfoResponse> => {
  return useQuery({
    queryKey: [
      "getProducts",
      token ?? "",
      params?.q ?? "",
      params?.status ?? "all",
      params?.page ?? 1,
      params?.limit ?? 20,
    ],
    queryFn: () => getProductsData(token, params),
    placeholderData: keepPreviousData,
    enabled,
  });
};

export interface CreateProductResponse {
  status: "loading" | "success" | "failed";
  message: string;
  product_data: Product | null;
  status_code: number;
}

export const initialCreateProductInfo: CreateProductResponse = {
  status: "loading",
  message: "Creating product...",
  product_data: null,
  status_code: 0,
};

// Async API call function for POST /api/product
export const createProductData = async (
  input: CreateApiProductInput,
  token?: string
): Promise<CreateProductResponse> => {
  const baseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080"
  ).replace(/\/+$/, "");
  const url = `${baseUrl}/api/product`;

  const authToken =
    token ??
    (typeof window !== "undefined"
      ? window.localStorage.getItem("auth_token") || ""
      : "");

  try {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    let body: BodyInit;
    if (input.thumbnail_file) {
      const formData = new FormData();
      formData.append("name", input.name);
      formData.append("price", String(input.price));
      formData.append("in_stock", String(input.in_stock));
      if (input.stock !== undefined) {
        formData.append("stock", String(input.stock));
      }
      if (input.category) formData.append("category", input.category);
      if (input.description) formData.append("description", input.description);
      formData.append("status", input.status ?? "pending");
      formData.append("thumbnail", input.thumbnail_file);
      body = formData;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify({
        name: input.name,
        price: input.price,
        in_stock: input.in_stock,
        stock: input.stock,
        category: input.category,
        description: input.description,
        thumbnail: input.thumbnail,
        status: input.status ?? "pending",
      });
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body,
    });

    const data:
      | (ApiProductItem & { message?: string; error?: string })
      | { message?: string; error?: string; data?: ApiProductItem }
      | null = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage =
        response.status === 401
          ? "Unauthorized: Invalid token or expired session."
          : (data && "error" in data && data.error) ||
            (data && "message" in data && data.message) ||
            response.statusText ||
            `Request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }

    const rawItem =
      data && "data" in data && data.data
        ? data.data
        : (data as ApiProductItem | null);

    return {
      status: "success",
      message:
        (data && "message" in data && data.message) ||
        "Product created successfully.",
      product_data: rawItem ? normalizeApiProduct(rawItem, 0) : null,
      status_code: response.status,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "An error occurred while creating product.";
    console.error("Error creating product:", message);
    return {
      ...initialCreateProductInfo,
      status: "failed",
      message,
      status_code: 0,
    };
  }
};

// Custom React Query Hook for POST /api/product
export const useCreateProductData = (
  token?: string
): UseMutationResult<CreateProductResponse, Error, CreateApiProductInput> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["createProduct", token ?? ""],
    mutationFn: (input: CreateApiProductInput) =>
      createProductData(input, token),
    onSuccess: (res) => {
      if (res.status === "success") {
        queryClient.invalidateQueries({ queryKey: ["getProducts"] });
      }
    },
  });
};

export interface UseProductsOptions {
  filters?: ProductFilterParams;
  initialProducts?: Product[];
  fallbackProducts?: Product[];
  enabled?: boolean;
  token?: string;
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
 * Compatibility wrapper around `useGetProductsData` supporting client-side filtering & fallback.
 */
export function useProducts(
  options: UseProductsOptions = {}
): UseProductsReturn {
  const {
    filters,
    initialProducts = [],
    fallbackProducts,
    enabled = true,
    token,
  } = options;

  const query = useGetProductsData(token, undefined, enabled);
  const response = query.data;

  const isLiveApi = response?.status === "success";
  const allProducts = useMemo(() => {
    if (response?.status === "success") {
      return response.products_data;
    }
    if (response?.status === "failed" && fallbackProducts?.length) {
      return fallbackProducts;
    }
    return initialProducts;
  }, [response, fallbackProducts, initialProducts]);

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
    apiTotal: response?.status === "success" ? response.total : allProducts.length,
    loading: query.isLoading || query.isFetching,
    error: response?.status === "failed" ? response.message : null,
    isLiveApi,
    refetch: async () => {
      await query.refetch();
    },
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
 * React Query hook for fetching a single dynamic product by slug or ID.
 */
export function useProduct(slugOrId: string): UseProductReturn {
  const query = useQuery({
    queryKey: ["getProduct", slugOrId],
    queryFn: async () => {
      const [found, listResult] = await Promise.all([
        getProductBySlugOrIdApi(slugOrId),
        getProductsData(),
      ]);
      const related =
        found && listResult.status === "success"
          ? listResult.products_data
            .filter((item) => item.id !== found.id)
            .slice(0, 4)
          : [];
      return { product: found, relatedProducts: related };
    },
    enabled: Boolean(slugOrId),
  });

  return {
    product: query.data?.product ?? null,
    relatedProducts: query.data?.relatedProducts ?? [],
    loading: query.isLoading,
    error:
      query.error instanceof Error
        ? query.error.message
        : null,
    refetch: async () => {
      await query.refetch();
    },
  };
}
