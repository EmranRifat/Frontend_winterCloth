import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, CartTotals, PromoCode } from "@/types/cart";
import { Product } from "@/types/product";
import { useSiteSettingsStore } from "@/store/useSiteSettingsStore";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  appliedPromo: PromoCode | null;

  // Actions
  addItem: (
    product: Product,
    selectedSize: string,
    selectedColor: { name: string; hex: string },
    quantity?: number
  ) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;

  // Computed
  getTotals: () => CartTotals;
  getTotalItems: () => number;
}

const AVAILABLE_PROMOS: Record<string, PromoCode> = {
  ARCTIC10: {
    code: "ARCTIC10",
    discountPercentage: 10,
    description: "10% off Alpine Expedition Gear",
  },
  WINTER20: {
    code: "WINTER20",
    discountPercentage: 20,
    description: "20% off Sub-Zero Winter Collection",
  },
  VIPFIRST: {
    code: "VIPFIRST",
    discountPercentage: 15,
    description: "15% off First Order Welcome Pass",
  },
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      appliedPromo: null,

      addItem: (product, selectedSize, selectedColor, quantity = 1) => {
        const id = `${product.id}_${selectedSize}_${selectedColor.name.toLowerCase().replace(/\s+/g, "-")}`;
        const existingItemIndex = get().items.findIndex((item) => item.id === id);

        const currentItems = [...get().items];
        if (existingItemIndex > -1) {
          const current = currentItems[existingItemIndex];
          const newQty = Math.min(current.quantity + quantity, current.maxStock);
          currentItems[existingItemIndex] = {
            ...current,
            quantity: newQty,
          };
          set({ items: currentItems, isOpen: true });
        } else {
          // Find stock for chosen variant
          const matchedVariant = product.variants.find(
            (v) => v.size === selectedSize && v.colorName === selectedColor.name
          );
          const maxStock = matchedVariant ? matchedVariant.stock : 10;

          const newItem: CartItem = {
            id,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.thumbnail || product.images[0],
            selectedSize,
            selectedColor,
            quantity: Math.min(quantity, maxStock),
            maxStock,
          };

          set({ items: [...currentItems, newItem], isOpen: true });
        }
      },

      removeItem: (itemId) => {
        set({
          items: get().items.filter((item) => item.id !== itemId),
        });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        set({
          items: get().items.map((item) =>
            item.id === itemId
              ? { ...item, quantity: Math.min(quantity, item.maxStock) }
              : item
          ),
        });
      },

      clearCart: () => {
        set({ items: [], appliedPromo: null });
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set({ isOpen: !get().isOpen }),

      applyPromoCode: (code: string) => {
        const cleanCode = code.trim().toUpperCase();
        const promo = AVAILABLE_PROMOS[cleanCode];

        if (promo) {
          set({ appliedPromo: promo });
          return {
            success: true,
            message: `Promo code ${cleanCode} applied! (${promo.discountPercentage}% discount)`,
          };
        } else {
          return {
            success: false,
            message: "Invalid promo code. Try 'ARCTIC10' or 'WINTER20'",
          };
        }
      },

      removePromoCode: () => {
        set({ appliedPromo: null });
      },

      getTotals: () => {
        const items = get().items;
        const subtotal = items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );

        const { freeShippingMin, flatShippingFee, taxRate } =
          useSiteSettingsStore.getState().settings;

        const shipping =
          subtotal === 0
            ? 0
            : freeShippingMin > 0 && subtotal >= freeShippingMin
              ? 0
              : Math.max(0, flatShippingFee);

        const tax =
          subtotal === 0
            ? 0
            : Math.round(subtotal * (Math.max(0, taxRate) / 100));

        // Discount
        const promo = get().appliedPromo;
        const discount = promo
          ? Math.round(subtotal * (promo.discountPercentage / 100))
          : 0;

        const total = Math.max(0, subtotal - discount + shipping + tax);

        return {
          subtotal,
          shipping,
          tax,
          discount,
          total,
        };
      },

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: "nordic_cart_storage",
      partialize: (state) => ({
        items: state.items,
        appliedPromo: state.appliedPromo,
      }),
    }
  )
);
