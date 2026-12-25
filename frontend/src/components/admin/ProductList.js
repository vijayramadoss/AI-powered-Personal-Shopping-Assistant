"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import Button from "@/components/ui/Button";
import StatusMessage from "@/components/ui/StatusMessage";
import { adminApi } from "@/lib/api";
import { formatPrice, toNumber } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";
import { control, Pager } from "./shared";

export default function ProductList() {
  const [query, setQuery] = useState({ q: "", page: 1 });
  const load = useCallback(() => adminApi.products(query), [query]);
  const { data, error, retry } = useLoad(load);
  const [message, setMessage] = useState("");

  function handleSearch(event) {
    event.preventDefault();
    setQuery({ q: new FormData(event.currentTarget).get("q"), page: 1 });
  }

  async function remove(product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setMessage("");
    try {
      await adminApi.deleteProduct(product.id);
      // A new object, so the list is loaded again.
      setQuery((current) => ({ ...current, page: 1 }));
    } catch (caught) {
      setMessage(caught.message);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
        <Link href="/admin/products/new" className="text-sm font-medium text-accent">
          Add a product
        </Link>
      </div>

      <form onSubmit={handleSearch} role="search" className="mt-5 flex gap-2">
        <input type="search" name="q" maxLength={80} aria-label="Find a product" placeholder="Name or brand" className={control} />
        <Button type="submit" variant="secondary" className="h-10">
          Find
        </Button>
      </form>

      {message && <p role="alert" className="mt-4 text-sm text-danger">{message}</p>}

      {error ? (
        <StatusMessage onRetry={retry}>{error.message}</StatusMessage>
      ) : !data ? (
        <StatusMessage>Loading products</StatusMessage>
      ) : data.products.length === 0 ? (
        <StatusMessage>No products found.</StatusMessage>
      ) : (
        <>
          {data.correctedQuery && (
            <p className="mt-4 text-sm">Showing results for “{data.correctedQuery}”.</p>
          )}
          {data.nearest && (
            <p className="mt-4 text-sm">Nothing has that exact name. Did you mean one of these?</p>
          )}
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {data.products.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
                <span className="min-w-0 flex-1 basis-56">
                  <span className="block font-medium">{product.name}</span>
                  <span className="block text-sm text-muted">
                    {product.categoryName}, {formatPrice(product.price)}
                  </span>
                </span>
                {/* The key starts the box again when the saved stock changes. */}
                <Stock key={`${product.id}-${product.stock}`} product={product} />
                <span className="flex gap-4 text-sm">
                  <Link href={`/admin/products/${product.id}`} className="font-medium text-accent">
                    Edit
                  </Link>
                  <button type="button" onClick={() => remove(product)} className="cursor-pointer text-danger">
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <Pager page={data.page} pages={data.pages} onChange={(page) => setQuery({ ...query, page })} />
        </>
      )}
    </>
  );
}

function Stock({ product }) {
  const [value, setValue] = useState(String(product.stock));
  const [saved, setSaved] = useState(product.stock);
  const [status, setStatus] = useState({ text: "", failed: false });
  const changed = value !== String(saved);

  async function save(event) {
    event.preventDefault();
    try {
      const data = await adminApi.setStock(product.id, toNumber(value));
      setSaved(data.product.stock);
      setValue(String(data.product.stock));
      setStatus({ text: "Saved", failed: false });
    } catch (error) {
      setStatus({ text: error.fields?.stock ?? error.message, failed: true });
    }
  }

  return (
    <form onSubmit={save} noValidate className="flex items-center gap-2 text-sm">
      <label className="flex items-center gap-2">
        Stock
        <input
          inputMode="numeric"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setStatus({ text: "", failed: false });
          }}
          aria-label={`Stock of ${product.name}`}
          className="h-9 w-20 rounded-md border border-line px-2"
        />
      </label>
      <button type="submit" disabled={!changed} className="cursor-pointer font-medium text-accent disabled:cursor-default disabled:opacity-40">
        Save
      </button>
      <span role="status" className={status.failed ? "text-danger" : "text-muted"}>
        {status.text}
      </span>
    </form>
  );
}
