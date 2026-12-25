"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function AddToCartButton({ product }) {
  const { user } = useAuth();
  const { cart, addItem } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!product.inStock) {
    return (
      <Button disabled className="mt-5 w-full sm:w-56">
        Out of stock
      </Button>
    );
  }

  if (!user) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
        className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-white hover:bg-accent-dark sm:w-56"
      >
        Log in to add to cart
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
    <div className="mt-5">
      <Button onClick={handleClick} disabled={busy} className="w-full sm:w-56">
        {busy ? "Adding" : "Add to cart"}
      </Button>
      <p role="status" className="mt-2 text-sm">
        {inCart > 0 && (
          <>
            {inCart} in your cart.{" "}
            <Link href="/cart" className="font-medium text-accent hover:underline">
              View cart
            </Link>
          </>
        )}
        {error && <span className="block text-danger">{error}</span>}
      </p>
    </div>
  );
}
