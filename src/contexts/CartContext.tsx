import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSiteContent } from './SiteContentContext';
import type { CartItem, LocationId } from '../types/clinic';

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  pickupLocation: LocationId | null;
  addItem: (productId: string, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  setPickupLocation: (id: LocationId) => void;
}

const STORAGE_KEY = 'lumen-cart';
const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is CartItem =>
      typeof i === 'object' && i !== null && typeof i.productId === 'string' && typeof i.qty === 'number'
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: {children: React.ReactNode;}) {
  const { content } = useSiteContent();
  const products = content.products;
  const [items, setItems] = useState<CartItem[]>(readStoredCart);
  const [pickupLocation, setPickupLocation] = useState<LocationId | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {

      /* storage unavailable */}
  }, [items]);

  const addItem = useCallback((productId: string, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) => i.productId === productId ? { ...i, qty: Math.min(99, i.qty + qty) } : i);
      }
      return [...prev, { productId, qty }];
    });
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    setItems((prev) =>
    qty <= 0 ?
    prev.filter((i) => i.productId !== productId) :
    prev.map((i) => i.productId === productId ? { ...i, qty: Math.min(99, qty) } : i)
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => {
      const product = products.find((p) => p.id === i.productId);
      return sum + (product ? product.price * i.qty : 0);
    }, 0);
    return { items, count, subtotal, pickupLocation, addItem, updateQty, removeItem, clear, setPickupLocation };
  }, [items, pickupLocation, products, addItem, updateQty, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}