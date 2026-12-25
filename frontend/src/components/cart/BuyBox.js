"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

// The backend enforces the same limit; this only keeps the buttons honest.
const MAX_PER_ITEM = 10;

const step = "h-10 w-10 cursor-pointer text-lg hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";

// Quantity, "Add to cart" and "Buy now" for one product.
export default function BuyBox({ product }) {
  const { user } = useAuth();
  const { cart, error: cartError, addItem } = useCart();
  const router = useRouter();
  const [chosen, setChosen] = useState(1);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  if (!product.inStock) {
    return (
      <Button disabled className="mt-5 w-full sm:w-56">
        Out of stock
      </Button>
    );
  }

  const inCart = cart?.items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const otherItems = (cart?.count ?? 0) - inCart;
  const room = Math.min(product.stock, MAX_PER_ITEM) - inCart;
  const quantity = Math.min(chosen, Math.max(room, 1));
  // Until the cart has arrived, we do not know what is already in it.
  const waiting = Boolean(user) && !cart && !cartError;

  async function run(action, work) {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    setBusy(action);
    setError("");
    try {
      await work();
    } catch (caught) {
      setError(caught.message);
    }
    setBusy("");
  }

  const add = () => run("add", () => addItem(product.id, quantity));

  // Makes sure the cart holds at least the chosen number, then goes to checkout.
  const buyNow = () =>
    run("buy", async () => {
      if (inCart < quantity) await addItem(product.id, quantity - inCart);
      router.push("/checkout");
    });

  return (
    <div className="mt-5">
      <div className="flex items-center gap-3">
        <span id="quantity-label" className="text-sm font-medium">
          Quantity
        </span>
        <div role="group" aria-labelledby="quantity-label" className="flex items-center rounded-md border border-line">
          <button
            type="button"
            onClick={() => setChosen(quantity - 1)}
            disabled={quantity <= 1}
            aria-label="One fewer"
            className={step}
          >
            −
          </button>
          <span aria-live="polite" className="w-9 text-center text-sm font-semibold">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setChosen(quantity + 1)}
            disabled={quantity >= room}
            aria-label="One more"
            className={step}
          >
            +
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-md">
        <Button variant="secondary" onClick={add} disabled={Boolean(busy) || waiting || room <= 0}>
          {busy === "add" ? "Adding" : "Add to cart"}
        </Button>
        <Button onClick={buyNow} disabled={Boolean(busy) || waiting}>
          {busy === "buy" ? "Please wait" : "Buy now"}
        </Button>
      </div>

      <div role="status" className="mt-2 text-sm">
        {inCart > 0 && (
          <p>
            {inCart} in your cart{room <= 0 && ", the most you can buy"}.{" "}
            <Link href="/cart" className="font-medium text-accent hover:underline">
              View cart
            </Link>
          </p>
        )}
        {otherItems > 0 && (
          <p className="text-muted">Buy now checks out everything in your cart.</p>
        )}
        {error && <p className="text-danger">{error}</p>}
      </div>
    </div>
  );
}
