"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import EmptyCart from "@/components/cart/EmptyCart";
import OrderSummary from "@/components/cart/OrderSummary";
import useFreshCart from "@/components/cart/useFreshCart";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import StatusMessage from "@/components/ui/StatusMessage";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { orderApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";

const FIELDS = [
  { name: "fullName", label: "Full name", autoComplete: "name" },
  { name: "phone", label: "Mobile number", type: "tel", autoComplete: "tel-national" },
  { name: "line1", label: "Address", autoComplete: "address-line1" },
  { name: "line2", label: "Flat or landmark (optional)", autoComplete: "address-line2" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
  { name: "pincode", label: "PIN code", inputMode: "numeric", autoComplete: "postal-code" },
];

export default function CheckoutView() {
  const { user } = useAuth();
  const { cart, error: cartError, reload } = useCart();
  const router = useRouter();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  useFreshCart();

  if (cartError) return <StatusMessage onRetry={reload}>{cartError.message}</StatusMessage>;
  if (!cart) return <StatusMessage>Loading checkout</StatusMessage>;

  async function handleSubmit(event) {
    event.preventDefault();
    const address = Object.fromEntries(new FormData(event.currentTarget));
    const form = event.currentTarget;
    setBusy(true);
    setError(null);
    try {
      const { order } = await orderApi.place({ ...address, expectedTotal: cart.total });
      form.reset();
      router.replace(`/orders/${order.id}?placed=1`);
      await reload();
      router.refresh(); // product pages show the new stock
    } catch (caught) {
      setError(caught);
      reload();
    }
    setBusy(false);
  }

  const fieldErrors = error?.fields ?? {};

  if (cart.items.length === 0) {
    // Right after ordering the cart is empty while the order page is opening.
    if (busy) return <StatusMessage>Placing your order</StatusMessage>;
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        <EmptyCart />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-[1fr_17rem]">
        <form onSubmit={handleSubmit} noValidate method="post" className="space-y-5">
          <h2 className="font-semibold">Delivery address</h2>
          {error && Object.keys(fieldErrors).length === 0 && (
            <p role="alert" className="rounded-md border border-danger px-3 py-2.5 text-sm text-danger">
              {error.message}
            </p>
          )}
          {FIELDS.map((field) => (
            <FormField
              key={field.name}
              {...field}
              defaultValue={field.name === "fullName" ? user?.name : undefined}
              error={fieldErrors[field.name]}
            />
          ))}
          <Button type="submit" disabled={busy || !cart.canCheckout} className="w-full">
            {busy ? "Placing your order" : "Place order"}
          </Button>
          <p className="text-sm text-muted">This is a demo store. No payment is taken.</p>
        </form>

        <OrderSummary count={cart.count} total={cart.total}>
          <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-muted">
            {cart.items.map((item) => (
              <li key={item.productId}>
                {item.quantity} × {item.name}, {formatPrice(item.lineTotal)}
                {item.problem && <span className="block text-danger">{item.problem}</span>}
              </li>
            ))}
          </ul>
        </OrderSummary>
      </div>
    </div>
  );
}
