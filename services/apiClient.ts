import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from "axios";

/**
 * REST API client configured for FastAPI & PostgreSQL backend.
 * Base URL defaults to process.env.NEXT_PUBLIC_API_URL or local FastAPI dev server (http://localhost:8000/api/v1).
 */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request Interceptor: Attach JWT Bearer Token if available
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("auth_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Standardized error parsing
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      // Backend returned 4xx or 5xx
      console.warn(
        `[API Error] ${error.response.status}:`,
        error.response.data || error.message
      );
    } else if (error.request) {
      // Network error / server not reachable (e.g. backend in development)
      console.info(
        `[API Info] Backend unreachable at ${API_BASE_URL}. Active fallback mode enabled.`
      );
    }
    return Promise.reject(error);
  }
);

export default apiClient;
