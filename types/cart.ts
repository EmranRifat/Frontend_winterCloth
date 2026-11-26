import { Product } from "./product";

export interface CartItem {
  id: string; // unique cart item id (e.g. productId_size_color)
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  selectedSize: string;
  selectedColor: {
    name: string;
    hex: string;
  };
  quantity: number;
  maxStock: number;
}

export interface PromoCode {
  code: string;
  discountPercentage: number;
  description: string;
}

export interface CartTotals {
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
}
