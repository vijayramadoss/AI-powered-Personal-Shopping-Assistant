"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import StatusMessage from "@/components/ui/StatusMessage";
import { orderApi } from "@/lib/api";
import { capitalise, formatDate, formatPrice } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

export default function OrderDetails() {
  const { id } = useParams();
  const justPlaced = useSearchParams().get("placed") === "1";
  const load = useCallback(() => orderApi.get(id), [id]);
  const { data, error, retry } = useLoad(load);

  if (error) {
    return (
      <StatusMessage onRetry={error.status === 404 ? undefined : retry}>{error.message}</StatusMessage>
    );
  }
  // The id check stops an earlier order flashing up while the next one loads.
  if (data?.order.id !== id) return <StatusMessage>Loading your order</StatusMessage>;

  const { order } = data;
  const { address } = order;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {justPlaced && (
        <p role="status" className="mb-6 rounded-md border border-accent px-4 py-3 text-accent">
          Your order has been placed.
        </p>
      )}
      <h1 className="text-2xl font-semibold tracking-tight">Order details</h1>
      <p className="mt-1 text-sm break-all text-muted">
        Placed on {formatDate(order.placedAt)}. Reference {order.id}
      </p>
      <p className="mt-3 text-sm">
        Status: <span className="font-medium">{capitalise(order.status)}</span>
      </p>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {order.items.map((item) => (
          <li key={item.productId} className="flex justify-between gap-4 py-4">
            <span className="min-w-0">
              <Link href={`/products/${item.slug}`} className="font-medium hover:text-accent">
                {item.name}
              </Link>
              <span className="block text-sm text-muted">
                {item.quantity} × {formatPrice(item.price)}
              </span>
            </span>
            <span className="shrink-0">{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex justify-between text-lg font-semibold">
        <span>Total</span>
        <span>{formatPrice(order.total)}</span>
      </p>

      <h2 className="mt-8 font-semibold">Delivery address</h2>
      <address className="mt-2 text-sm leading-6 break-words not-italic">
        {address.fullName}
        <br />
        {[address.line1, address.line2].filter(Boolean).join(", ")}
        <br />
        {address.city}, {address.state} {address.pincode}
        <br />
        {address.phone}
      </address>

      <Link href="/orders" className="mt-8 inline-block text-sm font-medium text-accent">
        All orders
      </Link>
    </div>
  );
}
