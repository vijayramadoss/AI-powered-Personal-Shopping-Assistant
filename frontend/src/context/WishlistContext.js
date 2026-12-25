"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { wishlistApi } from "@/lib/api";

const WishlistContext = createContext(null);

// One copy of the wishlist, so every heart and the header count agree.
export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState({ ownerId: null, products: null, error: null });

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const { products } = await wishlistApi.get();
      setState({ ownerId: userId, products, error: null });
    } catch (error) {
      setState({ ownerId: userId, products: null, error });
    }
  }, [userId]);

  useEffect(() => {
    // State is only set after the request finishes, not during the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function change(request) {
    const { products } = await request;
    setState({ ownerId: userId, products, error: null });
  }

  // Never show one person's list to the next person who logs in.
  const mine = userId && state.ownerId === userId;

  return (
    <WishlistContext.Provider
      value={{
        products: mine ? state.products : null,
        error: mine ? state.error : null,
        reload: load,
        add: (productId) => change(wishlistApi.add(productId)),
        remove: (productId) => change(wishlistApi.remove(productId)),
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside WishlistProvider");
  return context;
}
