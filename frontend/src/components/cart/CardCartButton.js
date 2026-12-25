"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const style =
  "flex h-9 w-full items-center justify-center rounded-md text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const primary = `${style} cursor-pointer bg-accent text-white hover:bg-accent-dark`;

export default function CardCartButton({ product }) {
  const { user } = useAuth();
  const { cart, addItem } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!product.inStock) {
    return (
      <button type="button" disabled className={`${style} cursor-not-allowed bg-line text-muted`}>
        Out of stock
      </button>
    );
  }

  if (!user) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`} className={primary}>
        Add to cart
      </Link>
    );
  }

  const inCart = cart?.items.find((item) => item.productId === product.id)?.quantity;

  async function handleClick() {
    setBusy(true);
    setError("");
    try {
      await addItem(product.id);
    } catch (caught) {
      setError(caught.message);
    }
    setBusy(false);
  }

  return (
    <>
      <button type="button" onClick={handleClick} disabled={busy} className={`${primary} disabled:opacity-60`}>
        {busy ? "Adding" : "Add to cart"}
      </button>
      <p role="status" className="text-xs">
        {inCart > 0 && (
          <Link href="/cart" className="mt-1 block text-center font-medium text-accent hover:underline">
            {inCart} in cart · View
          </Link>
        )}
        {error && <span className="mt-1 block text-center text-danger">{error}</span>}
      </p>
    </>
  );
}
