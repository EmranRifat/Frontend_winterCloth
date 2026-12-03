import apiClient from "./apiClient";
import { CheckoutFormData, Order, PaymentMethod } from "@/types/order";
import { CartItem } from "@/types/cart";

interface BackendOrderRecord {
  id: number | string;
  order_id: string;
  customer_name: string;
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
  total_amount: number;
  currency?: string;
  tracking_number?: string;
  status?: string;
  created_at?: string;
}

interface BackendOrderResponse {
  success?: boolean;
  message?: string;
  data?: BackendOrderRecord;
}

function mapBackendOrder(
  raw: BackendOrderRecord,
  fallbackItems: CartItem[] = []
): Order {
  let parsedItems: CartItem[] = fallbackItems;
  if (raw.items_json) {
    try {
      const parsed = JSON.parse(raw.items_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        parsedItems = parsed as CartItem[];
      }
    } catch {
      // Keep fallback items
    }
  }

  const normalizedStatus = (raw.status || "pending").toLowerCase();
  const validStatus: Order["status"] =
    normalizedStatus === "processing" ||
    normalizedStatus === "shipped" ||
    normalizedStatus === "delivered" ||
    normalizedStatus === "cancelled"
      ? normalizedStatus
      : "pending";

  const paymentMethod: PaymentMethod =
    raw.payment_method === "credit_card" ||
    raw.payment_method === "apple_pay" ||
    raw.payment_method === "klarna" ||
    raw.payment_method === "paypal"
      ? raw.payment_method
      : "cod";

  return {
    id: String(raw.id),
    orderNumber: raw.order_id,
    createdAt: raw.created_at || new Date().toISOString(),
    status: validStatus,
    items: parsedItems,
    shippingAddress: {
      firstName: raw.first_name || raw.customer_name || "",
      lastName: raw.last_name || "",
      email: raw.email || "",
      phone: raw.phone || "",
      addressLine1: raw.address_line1 || "",
      addressLine2: raw.address_line2 || "",
      city: raw.city || "",
      stateOrProvince: raw.state_or_province || "",
      postalCode: raw.postal_code || "",
      country: raw.country || "",
    },
    paymentMethod,
    subtotal: raw.subtotal ?? raw.total_amount,
    shippingFee: raw.shipping_fee ?? 0,
    tax: raw.tax ?? 0,
    discount: raw.discount ?? 0,
    total: raw.total_amount,
    trackingNumber: raw.tracking_number || "",
    estimatedDelivery: "3-5 Business Days (Cash on Delivery)",
  };
}

export const orderService = {
  /**
   * Submit an order to the Go Fiber backend API (`POST /api/orders`).
   */
  async submitOrder(
    checkoutData: CheckoutFormData,
    items: CartItem[],
    totals: {
      subtotal: number;
      shipping: number;
      tax: number;
      discount: number;
      total: number;
    }
  ): Promise<Order> {
    const payload = {
      ...checkoutData,
      paymentMethod: "cod",
      items,
      totals,
    };

    const response = await apiClient.post<BackendOrderResponse>(
      "/api/orders",
      payload
    );

    const rawOrder = response.data?.data;
    if (!rawOrder) {
      throw new Error("Invalid order response from server");
    }

    const mappedOrder = mapBackendOrder(rawOrder, items);

    if (typeof window !== "undefined") {
      localStorage.setItem("last_completed_order", JSON.stringify(mappedOrder));
    }

    return mappedOrder;
  },

  /**
   * Get an order by its ID or Order Number (`GET /api/orders/:id`).
   */
  async getOrder(orderId: string): Promise<Order | null> {
    try {
      const response = await apiClient.get<BackendOrderResponse>(
        `/api/orders/${encodeURIComponent(orderId)}`
      );
      if (response.data?.data) {
        return mapBackendOrder(response.data.data);
      }
    } catch {
      // Fall back to last completed order stored in browser
    }

    if (typeof window !== "undefined") {
      const lastOrder = localStorage.getItem("last_completed_order");
      if (lastOrder) {
        try {
          const parsed = JSON.parse(lastOrder) as Order;
          if (parsed.id === orderId || parsed.orderNumber === orderId) {
            return parsed;
          }
        } catch {
          return null;
        }
      }
    }

    return null;
  },
};
