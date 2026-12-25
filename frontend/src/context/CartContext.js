"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { cartApi } from "@/lib/api";

const CartContext = createContext(null);

// Keeps one copy of the cart, so the header and the pages always agree.
// Every change returns the whole cart from the backend, which does the sums.
export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState({ ownerId: null, cart: null, error: null });

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const { cart } = await cartApi.get();
      setState({ ownerId: userId, cart, error: null });
    } catch (error) {
      setState({ ownerId: userId, cart: null, error });
    }
  }, [userId]);

  useEffect(() => {
    // State is only set after the request finishes, not during the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function change(request) {
    const { cart } = await request;
    setState({ ownerId: userId, cart, error: null });
  }

  // Never show one person's cart to the next person who logs in.
  const mine = userId && state.ownerId === userId;

  return (
    <CartContext.Provider
      value={{
        cart: mine ? state.cart : null,
        error: mine ? state.error : null,
        reload: load,
        addItem: (productId, quantity) => change(cartApi.add(productId, quantity)),
        updateItem: (productId, quantity) => change(cartApi.update(productId, quantity)),
        removeItem: (productId) => change(cartApi.remove(productId)),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
