"use client";

import { useCallback } from "react";
import { productApi } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";

export default function AddProduct({ category, chosen, onAdd }) {
  const load = useCallback(
    () => productApi.list({ category: category.slug, limit: 48 }),
    [category.slug],
  );
  const { data, error, retry } = useLoad(load);

  if (error) {
    return (
      <button type="button" onClick={retry} className="mt-6 cursor-pointer text-sm text-accent underline">
        Could not load other products. Try again
      </button>
    );
  }

  const options = data?.products.filter((p) => !chosen.includes(p.slug)) ?? [];

  return (
    <label className="mt-6 block text-sm">
      <span className="mb-1.5 block font-medium">Add from {category.name.toLowerCase()}</span>
      <select
        value=""
        disabled={!data}
        onChange={(event) => event.target.value && onAdd(event.target.value)}
        className="h-11 w-full max-w-sm rounded-md border border-line bg-white px-3 text-base sm:text-sm"
      >
        <option value="">Choose a product</option>
        {options.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}
