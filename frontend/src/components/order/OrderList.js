"use client";

import Link from "next/link";
import StatusMessage from "@/components/ui/StatusMessage";
import { orderApi } from "@/lib/api";
import { capitalise, formatDate, formatPrice } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

export default function OrderList() {
  const { data, error, retry } = useLoad(orderApi.list);

  if (error) return <StatusMessage onRetry={retry}>{error.message}</StatusMessage>;
  if (!data) return <StatusMessage>Loading your orders</StatusMessage>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Your orders</h1>
      {data.orders.length === 0 ? (
        <div className="mt-6 rounded-md border border-line px-4 py-16 text-center">
          <p className="font-medium">You have not ordered anything yet</p>
          <Link href="/products" className="mt-3 inline-block text-sm font-medium text-accent">
            Browse products
          </Link>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {data.orders.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`} className="flex justify-between gap-4 py-4 hover:bg-surface">
                <span className="min-w-0">
                  <span className="block font-medium">
                    {formatDate(order.placedAt)}
                    <span className="ml-2 text-sm font-normal text-muted">{capitalise(order.status)}</span>
                  </span>
                  <span className="block truncate text-sm text-muted">
                    {order.items.map((item) => item.name).join(", ")}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">{formatPrice(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
