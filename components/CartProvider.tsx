"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartItem } from "@/lib/types";
import { calculateCartTotals } from "@/lib/pricing";

const CART_STORAGE_KEY = "openmarket-cart-v1";

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  itemCount: number;
  subtotalCents: number;
  cartFingerprint: string;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.productId === "string" &&
    candidate.productId.length > 0 &&
    typeof candidate.title === "string" &&
    typeof candidate.category === "string" &&
    typeof candidate.supplierName === "string" &&
    typeof candidate.image === "string" &&
    typeof candidate.unitPriceCents === "number" &&
    Number.isFinite(candidate.unitPriceCents) &&
    candidate.unitPriceCents > 0 &&
    typeof candidate.quantity === "number" &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity > 0 &&
    typeof candidate.maxStock === "number" &&
    Number.isFinite(candidate.maxStock) &&
    candidate.maxStock >= 1 &&
    typeof candidate.isDemo === "boolean"
  );
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCartItem).map((item) => ({
      ...item,
      quantity: Math.min(Math.max(1, Math.floor(item.quantity)), Math.max(1, Math.floor(item.maxStock))),
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setHydrated(true);

    function handleStorage(event: StorageEvent) {
      if (event.key === CART_STORAGE_KEY) {
        setItems(readStoredCart());
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors cleanly.
    }
  }, [items, hydrated]);

  const addItem = useCallback((incoming: Omit<CartItem, "quantity">, quantity = 1) => {
    if (!Number.isFinite(quantity) || !Number.isFinite(incoming.maxStock) || incoming.maxStock <= 0) {
      return;
    }
    const safeQty = Math.max(1, Math.floor(quantity));
    const safeMax = Math.max(1, Math.floor(incoming.maxStock));

    setItems((current) => {
      const existingIndex = current.findIndex((item) => item.productId === incoming.productId);
      if (existingIndex === -1) {
        return [...current, { ...incoming, maxStock: safeMax, quantity: Math.min(safeQty, safeMax) }];
      }
      return current.map((item, idx) => {
        if (idx !== existingIndex) return item;
        return {
          ...item,
          ...incoming,
          maxStock: safeMax,
          quantity: Math.min(item.quantity + safeQty, safeMax),
        };
      });
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (!Number.isFinite(quantity)) return;
    setItems((current) => {
      const rounded = Math.floor(quantity);
      if (rounded <= 0) return current.filter((item) => item.productId !== productId);
      return current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(rounded, Math.max(1, Math.floor(item.maxStock))) }
          : item
      );
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  const cartFingerprint = useMemo(() => {
    if (items.length === 0) return "empty";
    return [...items]
      .sort((a, b) => a.productId.localeCompare(b.productId))
      .map((item) => `${item.productId}:${item.quantity}`)
      .join("|");
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      itemCount: totals.itemCount,
      subtotalCents: totals.subtotalCents,
      cartFingerprint,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, hydrated, totals.itemCount, totals.subtotalCents, cartFingerprint, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
