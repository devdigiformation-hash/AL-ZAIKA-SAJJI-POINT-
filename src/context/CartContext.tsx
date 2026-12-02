"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export interface CartModifierSelection {
  group: string;
  option: string;
  priceDeltaPKR: number;
}

export interface CartItem {
  key: string;
  menuItemId: string;
  slug: string;
  title: string;
  portion: string;
  imageUrl: string | null;
  basePricePKR: number;
  unitPricePKR: number;
  quantity: number;
  isSample: boolean;
  selectedModifiers: CartModifierSelection[];
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotalPKR: number;
  isHydrated: boolean;
  addItem: (item: Omit<CartItem, "key">) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "alzaika_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function makeCartKey(menuItemId: string, mods: CartModifierSelection[]): string {
  const sig = [...mods]
    .sort((a, b) => a.group.localeCompare(b.group))
    .map((m) => `${m.group}:${m.option}`)
    .join("|");
  return `${menuItemId}::${sig}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // Ignore storage read errors
      } finally {
        setIsHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, isHydrated]);

  const addItem = (incoming: Omit<CartItem, "key">) => {
    const key = makeCartKey(incoming.menuItemId, incoming.selectedModifiers);
    setItems((prev) => {
      const idx = prev.findIndex((x) => x.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(25, next[idx].quantity + incoming.quantity),
        };
        return next;
      }
      return [...prev, { ...incoming, key }];
    });
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((x) => x.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((x) => (x.key === key ? { ...x, quantity: Math.min(25, quantity) } : x))
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((x) => x.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotalPKR = items.reduce((sum, i) => sum + i.unitPricePKR * i.quantity, 0);
    return {
      items,
      totalCount,
      subtotalPKR,
      isHydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, isHydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
