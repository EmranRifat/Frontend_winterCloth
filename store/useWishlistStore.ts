import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/types/product";

interface WishlistState {
  items: Product[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleWishlist: (product: Product) => {
        const current = get().items;
        const exists = current.some((p) => p.id === product.id);
        if (exists) {
          set({ items: current.filter((p) => p.id !== product.id) });
        } else {
          set({ items: [...current, product] });
        }
      },
      isInWishlist: (productId: string) => {
        return get().items.some((p) => p.id === productId);
      },
      removeItem: (productId: string) => {
        set({ items: get().items.filter((p) => p.id !== productId) });
      },
      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "nordic_wishlist_storage",
    }
  )
);
