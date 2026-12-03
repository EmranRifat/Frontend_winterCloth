"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import type { CartItem } from "@/types/cart";

export type AdminOrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled";

export interface BackendOrderItem {
  id: string;
  order_id: string;
  customer_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state_or_province: string;
  postal_code: string;
  country: string;
  payment_method: string;
  order_notes: string;
  items: CartItem[];
  subtotal: number;
  shipping_fee: number;
  tax: number;
  discount: number;
  total_amount: number;
  currency: string;
  tracking_number: string;
  status: AdminOrderStatus;
  created_at: string;
}

interface RawOrderRecord {
  id: number | string;
  order_id?: string;
  customer_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state_or_province?: string;
  postal_code?: string;
  country?: string;
  payment_method?: string;
  order_notes?: string;
  items_json?: string;
  subtotal?: number;
  shipping_fee?: number;
  tax?: number;
  discount?: number;
  total_amount?: number;
  currency?: string;
  tracking_number?: string;
  status?: string;
  created_at?: string;
}

interface RawOrdersListResponse {
  success?: boolean;
  count?: number;
  total?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
  data?: RawOrderRecord[];
}

export interface OrdersInfoResponse {
  status: "loading" | "success" | "failed";
  message: string;
  orders_data: BackendOrderItem[];
  total: number;
  count: number;
  page: number;
  limit: number;
  total_pages: number;
  status_code: number;
}

export interface GetOrdersParams {
  q?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export const initialOrdersInfo: OrdersInfoResponse = {
  status: "loading",
  message: "Fetching orders...",
  orders_data: [],
  total: 0,
  count: 0,
  page: 1,
  limit: 10,
  total_pages: 1,
  status_code: 0,
};

function normalizeOrder(raw: RawOrderRecord): BackendOrderItem {
  let items: CartItem[] = [];
  if (raw.items_json) {
    try {
      const parsed = JSON.parse(raw.items_json);
      if (Array.isArray(parsed)) {
        items = parsed as CartItem[];
      }
    } catch {
      items = [];
    }
  }

  const rawStatus = (raw.status || "pending").toLowerCase().trim();
  const status: AdminOrderStatus =
    rawStatus === "processing" ||
    rawStatus === "shipped" ||
    rawStatus === "delivered" ||
    rawStatus === "completed" ||
    rawStatus === "cancelled"
      ? rawStatus
      : "pending";

  return {
    id: String(raw.id),
    order_id: raw.order_id || `ORD-${raw.id}`,
    customer_name:
      raw.customer_name ||
      `${raw.first_name || ""} ${raw.last_name || ""}`.trim() ||
      "Customer",
    first_name: raw.first_name || "",
    last_name: raw.last_name || "",
    email: raw.email || "",
    phone: raw.phone || "",
    address_line1: raw.address_line1 || "",
    address_line2: raw.address_line2 || "",
    city: raw.city || "",
    state_or_province: raw.state_or_province || "",
    postal_code: raw.postal_code || "",
    country: raw.country || "",
    payment_method: raw.payment_method || "cod",
    order_notes: raw.order_notes || "",
    items,
    subtotal: Number(raw.subtotal ?? raw.total_amount ?? 0),
    shipping_fee: Number(raw.shipping_fee ?? 0),
    tax: Number(raw.tax ?? 0),
    discount: Number(raw.discount ?? 0),
    total_amount: Number(raw.total_amount ?? 0),
    currency: raw.currency || "USD",
    tracking_number: raw.tracking_number || "",
    status,
    created_at: raw.created_at || "",
  };
}

function getBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8080"
  ).replace(/\/+$/, "");
}

function getAuthHeaders(token?: string): Record<string, string> {
  const authToken =
    token ??
    (typeof window !== "undefined"
      ? window.localStorage.getItem("auth_token") || ""
      : "");
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}

// Async API call function for GET /api/orders
export const getOrdersData = async (
  token?: string,
  params?: GetOrdersParams
): Promise<OrdersInfoResponse> => {
  const reqPage = params?.page && params.page > 0 ? params.page : 1;
  const reqLimit = params?.limit && params.limit > 0 ? params.limit : 10;

  const searchParams = new URLSearchParams();
  if (params?.q?.trim()) searchParams.set("q", params.q.trim());
  if (params?.status && params.status !== "all") {
    searchParams.set("status", params.status);
  }
  searchParams.set("page", String(reqPage));
  searchParams.set("limit", String(reqLimit));

  const url = `${getBaseUrl()}/api/orders?${searchParams.toString()}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(token),
      cache: "no-store",
    });

    const data: RawOrdersListResponse | RawOrderRecord[] | null = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      const errorMessage =
        response.status === 401
          ? "Unauthorized: Invalid token or expired session."
          : response.statusText || `Request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }

    if (!data) {
      return {
        ...initialOrdersInfo,
        status: "failed",
        message: "No orders available.",
        page: reqPage,
        limit: reqLimit,
        status_code: response.status,
      };
    }

    const rawItems = Array.isArray(data) ? data : data.data ?? [];
    const normalizedOrders = rawItems.map(normalizeOrder);

    const count =
      !Array.isArray(data) && typeof data.count === "number"
        ? data.count
        : normalizedOrders.length;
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

    return {
      status: "success",
      message: "Orders successfully fetched.",
      orders_data: normalizedOrders,
      total,
      count,
      page,
      limit,
      total_pages: totalPages,
      status_code: response.status,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "An error occurred while fetching orders.";
    console.error("Error fetching orders:", message);
    return {
      ...initialOrdersInfo,
      status: "failed",
      message,
      page: reqPage,
      limit: reqLimit,
      status_code: 0,
    };
  }
};

// Custom React Query Hook for GET /api/orders
export const useGetOrdersData = (
  token?: string,
  params?: GetOrdersParams,
  enabled = true
): UseQueryResult<OrdersInfoResponse> => {
  return useQuery({
    queryKey: [
      "getOrders",
      token ?? "",
      params?.q ?? "",
      params?.status ?? "all",
      params?.page ?? 1,
      params?.limit ?? 10,
    ],
    queryFn: () => getOrdersData(token, params),
    placeholderData: keepPreviousData,
    enabled,
  });
};

// Custom React Query Hook for PATCH /api/orders/:id
export const useUpdateOrderStatusData = (
  token?: string
): UseMutationResult<
  { status: "success" | "failed"; message: string },
  Error,
  { id: string; nextStatus: AdminOrderStatus }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, nextStatus }) => {
      const response = await fetch(
        `${getBaseUrl()}/api/orders/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            ...getAuthHeaders(token),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          status: "failed" as const,
          message:
            (data && (data.error || data.message)) ||
            `Failed to update order status (${response.status})`,
        };
      }

      return {
        status: "success" as const,
        message: (data && data.message) || "Order status updated successfully.",
      };
    },
    onSuccess: (res) => {
      if (res.status === "success") {
        queryClient.invalidateQueries({ queryKey: ["getOrders"] });
      }
    },
  });
};

// Custom React Query Hook for DELETE /api/orders/:id
export const useDeleteOrderData = (
  token?: string
): UseMutationResult<
  { status: "success" | "failed"; message: string },
  Error,
  string
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(
        `${getBaseUrl()}/api/orders/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(token),
        }
      );

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          status: "failed" as const,
          message:
            (data && (data.error || data.message)) ||
            `Failed to delete order (${response.status})`,
        };
      }

      return {
        status: "success" as const,
        message: (data && data.message) || "Order deleted successfully.",
      };
    },
    onSuccess: (res) => {
      if (res.status === "success") {
        queryClient.invalidateQueries({ queryKey: ["getOrders"] });
      }
    },
  });
};
