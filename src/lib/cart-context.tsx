/**
 * cart-context.tsx — React context that wraps the cart state.
 * Mounted once in __root.tsx so all routes share the same cart instance.
 */

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Crop } from "./fasal-data";
import type { CartItem } from "./cart";
import {
  loadCart,
  addToCart,
  removeFromCart,
  updateCartItem,
  clearCart as clearCartStorage,
  cartTotal,
  cartItemCount,
} from "./cart";

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  addItem: (crop: Crop, quantityKg: number) => void;
  removeItem: (cropId: string) => void;
  updateItem: (cropId: string, quantityKg: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Hydrate from localStorage after mount (SSR-safe)
  useEffect(() => {
    setItems(loadCart());
  }, []);

  const addItem = (crop: Crop, quantityKg: number) =>
    setItems((prev) => addToCart(prev, crop, quantityKg));

  const removeItem = (cropId: string) => setItems((prev) => removeFromCart(prev, cropId));

  const updateItem = (cropId: string, quantityKg: number) =>
    setItems((prev) => updateCartItem(prev, cropId, quantityKg));

  const clearCart = () => {
    clearCartStorage();
    setItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        count: cartItemCount(items),
        total: cartTotal(items),
        addItem,
        removeItem,
        updateItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
