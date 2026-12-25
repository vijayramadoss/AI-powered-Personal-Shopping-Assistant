import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { priceBands } from "@/lib/priceBands";
import { productsHref, withFilters } from "@/lib/searchParams";

function priceLabel({ category, minPrice = "", maxPrice = "" }) {
  const band = priceBands(category).find((b) => b.minPrice === minPrice && b.maxPrice === maxPrice);
  if (band) return band.label;
  if (minPrice && maxPrice) return `${formatPrice(Number(minPrice))} to ${formatPrice(Number(maxPrice))}`;
  return minPrice ? `From ${formatPrice(Number(minPrice))}` : `Up to ${formatPrice(Number(maxPrice))}`;
}

// The filters in use, each with a way to remove it.
export function activeFilters(filters) {
  const chips = [];
  for (const name of filters.brand?.split(",") ?? []) {
    const rest = filters.brand.split(",").filter((b) => b !== name).join(",");
    chips.push({ label: name, href: withFilters(filters, { brand: rest }) });
  }
  if (filters.minPrice || filters.maxPrice) {
    chips.push({ label: priceLabel(filters), href: withFilters(filters, { minPrice: "", maxPrice: "" }) });
  }
  if (filters.minRating) {
    chips.push({ label: `${filters.minRating}★ and above`, href: withFilters(filters, { minRating: "" }) });
  }
  if (filters.inStock) {
    chips.push({ label: "In stock only", href: withFilters(filters, { inStock: "" }) });
  }
  return chips;
}

// Keeps what was searched for and the category; drops the rest.
export function clearedHref({ q, category, sort }) {
  return productsHref(Object.fromEntries(Object.entries({ q, category, sort }).filter(([, v]) => v)));
}

export default function FilterChips({ filters }) {
  const chips = activeFilters(filters);
  if (chips.length === 0) return null;

  return (
    <ul aria-label="Filters in use" className="mb-3 flex flex-wrap items-center gap-2 text-sm">
      {chips.map(({ label, href }) => (
        <li key={label}>
          <Link
            href={href}
            scroll={false}
            aria-label={`Remove filter: ${label}`}
            className="block rounded-sm border border-line bg-surface px-2.5 py-1 hover:border-muted"
          >
            {label} <span aria-hidden="true">✕</span>
          </Link>
        </li>
      ))}
      <li>
        <Link href={clearedHref(filters)} scroll={false} className="font-medium text-accent hover:underline">
          Clear all
        </Link>
      </li>
    </ul>
  );
}
