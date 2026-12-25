"use client";

import Link from "next/link";
import StatusMessage from "@/components/ui/StatusMessage";
import { useCart } from "@/context/CartContext";
import CartLine from "./CartLine";
import EmptyCart from "./EmptyCart";
import OrderSummary from "./OrderSummary";
import useFreshCart from "./useFreshCart";

export default function CartView() {
  const { cart, error, reload } = useCart();
  useFreshCart();

  if (error) return <StatusMessage onRetry={reload}>{error.message}</StatusMessage>;
  if (!cart) return <StatusMessage>Loading your cart</StatusMessage>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Your cart</h1>
      {cart.items.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-[1fr_17rem]">
          <ul className="divide-y divide-line border-b border-line">
            {cart.items.map((item) => (
              <CartLine key={item.productId} item={item} />
            ))}
          </ul>
          <OrderSummary count={cart.count} total={cart.total}>
            {cart.canCheckout ? (
              <Link
                href="/checkout"
                className="mt-4 flex h-11 items-center justify-center rounded-md bg-accent text-sm font-medium text-white hover:bg-accent-dark"
              >
                Checkout
              </Link>
            ) : (
              <p className="mt-4 text-sm text-danger">
                Change or remove the items marked in red to continue.
              </p>
            )}
          </OrderSummary>
        </div>
      )}
    </div>
  );
}
