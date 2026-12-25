"use client";

import { useRouter } from "next/navigation";
import { withFilters } from "@/lib/searchParams";

// Choosing an order applies it straight away.
export default function SortSelect({ filters, hasRatings, className = "" }) {
  const router = useRouter();

  return (
    <label className={`flex min-w-0 items-center justify-center gap-1.5 text-sm ${className}`}>
      <span className="shrink-0">Sort by:</span>
      <select
        value={filters.sort ?? "popular"}
        onChange={(event) => router.push(withFilters(filters, { sort: event.target.value }), { scroll: false })}
        className="min-w-0 cursor-pointer bg-white py-1 font-semibold"
      >
        <option value="popular">Popularity</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
        <option value="newest">Newest</option>
        {hasRatings && <option value="rating">Rating</option>}
      </select>
    </label>
  );
}
