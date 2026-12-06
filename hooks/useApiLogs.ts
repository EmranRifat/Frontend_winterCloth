"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import { API_BASE_URL } from "@/lib/api";

export type ApiLogLevel = "info" | "success" | "warning" | "error";

export type ApiHttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiLogItem {
  id: number;
  method: string;
  path: string;
  query: string;
  status_code: number;
  level: ApiLogLevel;
  latency_ms: number;
  ip: string;
  user_agent: string;
  request_headers: string;
  request_body: string;
  response_headers: string;
  response_body: string;
  error_message: string;
  created_at: string;
}

export interface ApiLogsStats {
  total: number;
  success: number;
  info: number;
  warning: number;
  error: number;
  avg_latency_ms: number;
}

interface RawApiLogRecord {
  id: number | string;
  method?: string;
  path?: string;
  query?: string;
  status_code?: number;
  level?: string;
  latency_ms?: number;
  ip?: string;
  user_agent?: string;
  request_headers?: string;
  request_body?: string;
  response_headers?: string;
  response_body?: string;
  error_message?: string;
  created_at?: string;
}

interface RawApiLogsResponse {
  success?: boolean;
  count?: number;
  total?: number;
  page?: number;
  limit?: number;
  total_pages?: number;
  stats?: Partial<ApiLogsStats>;
  data?: RawApiLogRecord[];
}

export interface ApiLogsInfoResponse {
  status: "loading" | "success" | "failed";
  message: string;
  logs: ApiLogItem[];
  total: number;
  count: number;
  page: number;
  limit: number;
  total_pages: number;
  stats: ApiLogsStats;
  status_code: number;
}

export interface GetApiLogsParams {
  q?: string;
  level?: "all" | ApiLogLevel;
  method?: "all" | ApiHttpMethod;
  page?: number;
  limit?: number;
}

export const initialApiLogsInfo: ApiLogsInfoResponse = {
  status: "loading",
  message: "Fetching API logs...",
  logs: [],
  total: 0,
  count: 0,
  page: 1,
  limit: 20,
  total_pages: 1,
  stats: {
    total: 0,
    success: 0,
    info: 0,
    warning: 0,
    error: 0,
    avg_latency_ms: 0,
  },
  status_code: 0,
};

function normalizeLevel(raw?: string, statusCode?: number): ApiLogLevel {
  const lower = (raw || "").toLowerCase().trim();
  if (
    lower === "info" ||
    lower === "success" ||
    lower === "warning" ||
    lower === "error"
  ) {
    return lower;
  }
  const code = Number(statusCode || 0);
  if (code >= 500) return "error";
  if (code >= 400) return "warning";
  if (code >= 200 && code < 300) return "success";
  return "info";
}

function normalizeLogItem(raw: RawApiLogRecord): ApiLogItem {
  const statusCode = Number(raw.status_code ?? 0);
  return {
    id: Number(raw.id),
    method: (raw.method || "GET").toUpperCase(),
    path: raw.path || "/",
    query: raw.query || "",
    status_code: statusCode,
    level: normalizeLevel(raw.level, statusCode),
    latency_ms: Number.isFinite(Number(raw.latency_ms))
      ? Number(raw.latency_ms)
      : 0,
    ip: raw.ip || "—",
    user_agent: raw.user_agent || "",
    request_headers: raw.request_headers || "{}",
    request_body: raw.request_body || "",
    response_headers: raw.response_headers || "{}",
    response_body: raw.response_body || "",
    error_message: raw.error_message || "",
    created_at: raw.created_at || "",
  };
}

function getAuthHeaders(): Record<string, string> {
  const authToken =
    typeof window !== "undefined"
      ? window.localStorage.getItem("auth_token") || ""
      : "";
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}

export async function getApiLogsData(
  params?: GetApiLogsParams
): Promise<ApiLogsInfoResponse> {
  const reqPage = params?.page && params.page > 0 ? params.page : 1;
  const reqLimit = params?.limit && params.limit > 0 ? params.limit : 20;

  const searchParams = new URLSearchParams();
  if (params?.q?.trim()) searchParams.set("q", params.q.trim());
  if (params?.level && params.level !== "all") {
    searchParams.set("level", params.level);
  }
  if (params?.method && params.method !== "all") {
    searchParams.set("method", params.method);
  }
  searchParams.set("page", String(reqPage));
  searchParams.set("limit", String(reqLimit));

  const url = `${API_BASE_URL}/api/logs?${searchParams.toString()}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const data: RawApiLogsResponse | null = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      const errorMessage =
        response.status === 404
          ? "API logs endpoint not found (restart backend server to load /api/logs)."
          : response.statusText || `Request failed with status ${response.status}`;
      return {
        ...initialApiLogsInfo,
        status: "failed",
        message: errorMessage,
        page: reqPage,
        limit: reqLimit,
        status_code: response.status,
      };
    }

    const rawItems = Array.isArray(data?.data) ? data.data : [];
    const logs = rawItems.map(normalizeLogItem);

    const count =
      typeof data?.count === "number" ? data.count : logs.length;
    const total = typeof data?.total === "number" ? data.total : count;
    const page = typeof data?.page === "number" ? data.page : reqPage;
    const limit = typeof data?.limit === "number" ? data.limit : reqLimit;
    const totalPages =
      typeof data?.total_pages === "number"
        ? Math.max(1, data.total_pages)
        : Math.max(1, Math.ceil(total / limit));

    const stats: ApiLogsStats = {
      total: Number(data?.stats?.total ?? total),
      success: Number(data?.stats?.success ?? 0),
      info: Number(data?.stats?.info ?? 0),
      warning: Number(data?.stats?.warning ?? 0),
      error: Number(data?.stats?.error ?? 0),
      avg_latency_ms: Number(data?.stats?.avg_latency_ms ?? 0),
    };

    return {
      status: "success",
      message: "API logs fetched successfully.",
      logs,
      total,
      count,
      page,
      limit,
      total_pages: totalPages,
      stats,
      status_code: response.status,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to connect to the backend server.";
    return {
      ...initialApiLogsInfo,
      status: "failed",
      message,
      page: reqPage,
      limit: reqLimit,
      status_code: 0,
    };
  }
}

export function useGetApiLogs(
  params?: GetApiLogsParams,
  options?: { enabled?: boolean; refetchInterval?: number | false }
): UseQueryResult<ApiLogsInfoResponse> {
  return useQuery({
    queryKey: [
      "apiLogs",
      params?.q ?? "",
      params?.level ?? "all",
      params?.method ?? "all",
      params?.page ?? 1,
      params?.limit ?? 20,
    ],
    queryFn: () => getApiLogsData(params),
    placeholderData: keepPreviousData,
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
  });
}

export function useClearApiLogs(): UseMutationResult<
  { status: "success" | "failed"; message: string; deleted?: number },
  Error,
  void
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await fetch(`${API_BASE_URL}/api/logs`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          status: "failed" as const,
          message:
            (data && (data.error || data.message)) ||
            `Failed to clear logs (${response.status})`,
        };
      }
      return {
        status: "success" as const,
        message: (data && data.message) || "All API logs cleared.",
        deleted: typeof data?.deleted === "number" ? data.deleted : undefined,
      };
    },
    onSuccess: (res) => {
      if (res.status === "success") {
        queryClient.invalidateQueries({ queryKey: ["apiLogs"] });
      }
    },
  });
}

export function useDeleteApiLog(): UseMutationResult<
  { status: "success" | "failed"; message: string },
  Error,
  number
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`${API_BASE_URL}/api/logs/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          status: "failed" as const,
          message:
            (data && (data.error || data.message)) ||
            `Failed to delete log (${response.status})`,
        };
      }
      return {
        status: "success" as const,
        message: (data && data.message) || "API log deleted.",
      };
    },
    onSuccess: (res) => {
      if (res.status === "success") {
        queryClient.invalidateQueries({ queryKey: ["apiLogs"] });
      }
    },
  });
}
