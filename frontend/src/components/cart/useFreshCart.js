"use client";

import { useEffect } from "react";
import { useCart } from "@/context/CartContext";

// Prices and stock may have changed, so the cart is read again on opening a page.
export default function useFreshCart() {
  const { reload } = useCart();

  useEffect(() => {
    reload();
    // reload changes only when a different user logs in.
  }, [reload]);
}
