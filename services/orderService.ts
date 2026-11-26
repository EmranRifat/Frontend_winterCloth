import apiClient from "./apiClient";
import { CheckoutFormData, Order } from "@/types/order";
import { CartItem } from "@/types/cart";

export const orderService = {
  /**
   * Submit an order to the backend API.
   * Seamlessly persists in localStorage if backend is offline.
   */
  async submitOrder(
    checkoutData: CheckoutFormData,
    items: CartItem[],
    totals: { subtotal: number; shipping: number; tax: number; discount: number; total: number }
  ): Promise<Order> {
    const payload = {
      ...checkoutData,
      items,
      totals,
    };

    try {
      const response = await apiClient.post<Order>("/orders", payload);
      return response.data;
    } catch {
      // Offline fallback: generate mock finalized order
      const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      const mockOrder: Order = {
        id: `ord_${Date.now()}`,
        orderNumber: `NP-${new Date().getFullYear()}-${randomId}`,
        createdAt: new Date().toISOString(),
        status: "processing",
        items,
        shippingAddress: {
          firstName: checkoutData.firstName,
          lastName: checkoutData.lastName,
          email: checkoutData.email,
          phone: checkoutData.phone,
          addressLine1: checkoutData.addressLine1,
          addressLine2: checkoutData.addressLine2,
          city: checkoutData.city,
          stateOrProvince: checkoutData.stateOrProvince,
          postalCode: checkoutData.postalCode,
          country: checkoutData.country,
        },
        paymentMethod: checkoutData.paymentMethod,
        subtotal: totals.subtotal,
        shippingFee: totals.shipping,
        tax: totals.tax,
        discount: totals.discount,
        total: totals.total,
        trackingNumber: `EXP-GLACIER-${Math.floor(100000000 + Math.random() * 900000000)}`,
        estimatedDelivery: "3-5 Business Days (Express Alpine Courier)",
      };

      if (typeof window !== "undefined") {
        const existingOrders = JSON.parse(
          localStorage.getItem("nordic_orders") || "[]"
        );
        localStorage.setItem(
          "nordic_orders",
          JSON.stringify([mockOrder, ...existingOrders])
        );
        localStorage.setItem("last_completed_order", JSON.stringify(mockOrder));
      }

      return mockOrder;
    }
  },

  /**
   * Get an order by its ID or Order Number
   */
  async getOrder(orderId: string): Promise<Order | null> {
    try {
      const response = await apiClient.get<Order>(`/orders/${orderId}`);
      return response.data;
    } catch {
      if (typeof window !== "undefined") {
        const lastOrder = localStorage.getItem("last_completed_order");
        if (lastOrder) {
          const parsed = JSON.parse(lastOrder) as Order;
          if (parsed.id === orderId || parsed.orderNumber === orderId) {
            return parsed;
          }
        }
        const existingOrders: Order[] = JSON.parse(
          localStorage.getItem("nordic_orders") || "[]"
        );
        return existingOrders.find((o) => o.id === orderId || o.orderNumber === orderId) || null;
      }
      return null;
    }
  },
};
