"use client";

import Link from "next/link";
import StatusMessage from "@/components/ui/StatusMessage";
import { adminApi } from "@/lib/api";
import { capitalise, formatPrice } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

export default function Overview() {
  const { data, error, retry } = useLoad(adminApi.summary);

  if (error) return <StatusMessage onRetry={retry}>{error.message}</StatusMessage>;
  if (!data) return <StatusMessage>Loading the overview</StatusMessage>;

  const figures = [
    ["Sales", formatPrice(data.revenue)],
    ["Orders", data.orders],
    ["Average order", formatPrice(data.averageOrder)],
    ["Customers", data.customers],
    ["Products", data.products],
  ];

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>

      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-md border border-line p-3">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-lg font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-muted">Cancelled orders are not counted as sales.</p>

      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <Section title="Best sellers" empty="Nothing sold yet." rows={data.topProducts}>
          {(product) => (
            <li key={product.id} className="flex justify-between gap-4 py-2.5">
              <span className="min-w-0 truncate">{product.name}</span>
              <span className="shrink-0 text-muted">
                {product.sold} sold, {formatPrice(product.revenue)}
              </span>
            </li>
          )}
        </Section>

        <Section title="Running low" empty="Everything is well stocked." rows={data.lowStock}>
          {(product) => (
            <li key={product.id} className="flex justify-between gap-4 py-2.5">
              <Link href={`/admin/products/${product.id}`} className="min-w-0 truncate hover:text-accent">
                {product.name}
              </Link>
              <span className={`shrink-0 ${product.stock ? "text-muted" : "text-danger"}`}>
                {product.stock ? `${product.stock} left` : "Out of stock"}
              </span>
            </li>
          )}
        </Section>

        <Section title="Orders by status" rows={data.ordersByStatus}>
          {(row) => (
            <li key={row.status} className="flex justify-between gap-4 py-2.5">
              <span>{capitalise(row.status)}</span>
              <span className="text-muted">{row.count}</span>
            </li>
          )}
        </Section>
      </div>
    </>
  );
}

function Section({ title, empty, rows, children }) {
  return (
    <section>
      <h2 className="mb-2 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line text-sm">{rows.map(children)}</ul>
      )}
    </section>
  );
}
