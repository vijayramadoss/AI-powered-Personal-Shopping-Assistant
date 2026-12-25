"use client";

import { useCallback, useState } from "react";
import StatusMessage from "@/components/ui/StatusMessage";
import { adminApi } from "@/lib/api";
import { capitalise, formatDate, formatPrice } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";
import { control, Pager } from "./shared";

const STATUSES = ["placed", "shipped", "delivered", "cancelled"];

export default function OrderAdmin() {
  const [query, setQuery] = useState({ status: "", page: 1 });
  const load = useCallback(() => adminApi.orders(query), [query]);
  const { data, error, retry } = useLoad(load);
  const [message, setMessage] = useState("");

  async function change(order, status) {
    if (status === "cancelled" && !window.confirm("Cancel this order and return its items to stock?")) {
      return;
    }
    setMessage("");
    try {
      await adminApi.changeOrderStatus(order.id, status);
    } catch (caught) {
      setMessage(caught.message);
    }
    // Loaded again either way, so the list shows what is really saved.
    setQuery((current) => ({ ...current }));
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>

      <label className="mt-5 block max-w-52 text-sm font-medium">
        Show
        <select
          value={query.status}
          onChange={(event) => setQuery({ status: event.target.value, page: 1 })}
          className={`${control} mt-1.5`}
        >
          <option value="">All orders</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {capitalise(status)}
            </option>
          ))}
        </select>
      </label>

      {message && <p role="alert" className="mt-4 text-sm text-danger">{message}</p>}

      {error ? (
        <StatusMessage onRetry={retry}>{error.message}</StatusMessage>
      ) : !data ? (
        <StatusMessage>Loading orders</StatusMessage>
      ) : data.orders.length === 0 ? (
        <StatusMessage>No orders to show.</StatusMessage>
      ) : (
        <>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {data.orders.map((order) => (
              <li key={order.id} className="py-4 text-sm">
                <p className="flex justify-between gap-4 text-base font-medium">
                  <span>
                    {formatDate(order.placedAt)}, {capitalise(order.status)}
                  </span>
                  <span>{formatPrice(order.total)}</span>
                </p>
                <p className="mt-1 break-words text-muted">
                  {order.customer ? `${order.customer.name} (${order.customer.email})` : "Deleted account"}
                </p>
                <p className="mt-1">
                  {order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}
                </p>
                <p className="mt-1 break-words text-muted">
                  {[order.address.line1, order.address.line2, order.address.city, order.address.state]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  {order.address.pincode}, {order.address.phone}
                </p>
                {order.nextStatuses.length > 0 && (
                  <p className="mt-2 flex gap-4">
                    {order.nextStatuses.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => change(order, status)}
                        className={`cursor-pointer font-medium ${status === "cancelled" ? "text-danger" : "text-accent"}`}
                      >
                        {status === "cancelled" ? "Cancel order" : `Mark as ${status}`}
                      </button>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <Pager page={data.page} pages={data.pages} onChange={(page) => setQuery({ ...query, page })} />
        </>
      )}
    </div>
  );
}
