/**
 * cart.ts — Client-side cart state with localStorage persistence.
 * Cart is session-scoped: cleared on logout, persisted on refresh.
 */

import type { Crop } from "./fasal-data";

export type CartItem = {
  crop: Crop;
  quantityKg: number;
};

const CART_KEY = "fasal_cart";

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // Storage full or private mode — silently ignore
  }
}

export function clearCart(): void {
  try {
    localStorage.removeItem(CART_KEY);
  } catch {
    // ignore
  }
}

export function addToCart(items: CartItem[], crop: Crop, quantityKg: number): CartItem[] {
  const existing = items.find((i) => i.crop.id === crop.id);
  let next: CartItem[];
  if (existing) {
    next = items.map((i) =>
      i.crop.id === crop.id
        ? { ...i, quantityKg: Math.min(i.quantityKg + quantityKg, crop.quantityKg) }
        : i,
    );
  } else {
    next = [...items, { crop, quantityKg }];
  }
  saveCart(next);
  return next;
}

export function removeFromCart(items: CartItem[], cropId: string): CartItem[] {
  const next = items.filter((i) => i.crop.id !== cropId);
  saveCart(next);
  return next;
}

export function updateCartItem(items: CartItem[], cropId: string, quantityKg: number): CartItem[] {
  const next =
    quantityKg <= 0
      ? items.filter((i) => i.crop.id !== cropId)
      : items.map((i) => (i.crop.id === cropId ? { ...i, quantityKg } : i));
  saveCart(next);
  return next;
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.crop.pricePerKg * i.quantityKg, 0);
}

export function cartItemCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantityKg, 0);
}
