import { CartItem } from "./cart";

export type PaymentMethod = "credit_card" | "apple_pay" | "klarna" | "paypal" | "cod";

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateOrProvince: string;
  postalCode: string;
  country: string;
}

export interface CheckoutFormData extends ShippingAddress {
  paymentMethod: PaymentMethod;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
  saveInformation?: boolean;
  orderNotes?: string;
  agreeTerms: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  items: CartItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingFee: number;
  tax: number;
  discount: number;
  total: number;
  trackingNumber?: string;
  estimatedDelivery: string;
}
