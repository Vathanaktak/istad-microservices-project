"use client";

import { create } from "zustand";
import { CART_STORAGE_KEY } from "@/lib/constants";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  hydrated: boolean;
  hydrate: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

function persist(items: CartItem[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  hydrated: false,

  hydrate: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
      set({ items: Array.isArray(parsed) ? parsed : [], hydrated: true });
    } catch {
      set({ items: [], hydrated: true });
    }
  },

  addItem: (product, quantity = 1) => {
    const current = get().items;
    const existing = current.find((i) => i.productId === product.productId);
    const next = existing
      ? current.map((i) =>
          i.productId === product.productId ? { ...i, quantity: i.quantity + quantity } : i
        )
      : [...current, { ...product, quantity }];
    persist(next);
    set({ items: next });
  },

  updateQuantity: (productId, quantity) => {
    const next =
      quantity <= 0
        ? get().items.filter((i) => i.productId !== productId)
        : get().items.map((i) => (i.productId === productId ? { ...i, quantity } : i));
    persist(next);
    set({ items: next });
  },

  removeItem: (productId) => {
    const next = get().items.filter((i) => i.productId !== productId);
    persist(next);
    set({ items: next });
  },

  clearCart: () => {
    persist([]);
    set({ items: [] });
  },
}));
