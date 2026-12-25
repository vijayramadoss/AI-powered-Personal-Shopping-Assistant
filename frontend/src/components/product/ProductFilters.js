import Form from "next/form";
import Link from "next/link";
import { priceBands } from "@/lib/priceBands";
import { withFilters } from "@/lib/searchParams";

const heading = "mb-2 text-sm font-semibold";
const control = "h-9 w-full min-w-0 rounded-md border border-line px-2 text-sm";

// Every choice is a link, so it applies at once, can be bookmarked, and the
// back button undoes it.
function Choice({ href, checked, count, children }) {
  return (
    <li>
      <Link href={href} scroll={false} className="flex items-center gap-2 py-1 text-sm hover:text-accent">
        <span
          aria-hidden="true"
          className={`flex size-4 shrink-0 items-center justify-center rounded-sm border text-[11px] ${
            checked ? "border-accent bg-accent text-white" : "border-muted/60"
          }`}
        >
          {checked ? "✓" : ""}
        </span>
        <span>{children}</span>
        {checked && <span className="sr-only">(selected)</span>}
        {count !== undefined && <span className="ml-auto text-xs text-muted">{count}</span>}
      </Link>
    </li>
  );
}

export default function ProductFilters({ filters, facets, errors = {} }) {
  const selected = filters.brand?.split(",") ?? [];

  // Brands and price bands differ between categories, so they start again.
  const categoryHref = (slug) =>
    withFilters(filters, { category: slug, brand: "", minPrice: "", maxPrice: "" });

  const brandHref = (name) =>
    withFilters(filters, {
      brand: (selected.includes(name) ? selected.filter((b) => b !== name) : [...selected, name]).join(","),
    });

  const { minPrice = "", maxPrice = "", ...others } = filters;
  const section = "border-b border-line p-3.5 last:border-b-0";

  return (
    <div>
      <section className={section}>
        <h2 className={heading}>Category</h2>
        <ul>
          {[{ name: "All categories", slug: "" }, ...facets.categories].map(({ name, slug, count }) => {
            const current = (filters.category ?? "") === slug;
            return (
              <li key={slug}>
                <Link
                  href={categoryHref(slug)}
                  aria-current={current ? "true" : undefined}
                  scroll={false}
                  className={`flex justify-between gap-2 py-1 text-sm hover:text-accent ${
                    current ? "font-semibold text-accent" : ""
                  }`}
                >
                  {name}
                  <span className="text-xs text-muted">{count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={section}>
        <h2 className={heading}>Price</h2>
        <ul>
          {priceBands(filters.category).map((band) => {
            const checked = band.minPrice === minPrice && band.maxPrice === maxPrice;
            return (
              <Choice
                key={band.label}
                checked={checked}
                href={withFilters(
                  filters,
                  checked ? { minPrice: "", maxPrice: "" } : { minPrice: band.minPrice, maxPrice: band.maxPrice },
                )}
              >
                {band.label}
              </Choice>
            );
          })}
        </ul>
        {/* The key resets the boxes whenever the price in the address changes. */}
        <Form action="/products" key={`${minPrice}-${maxPrice}`} scroll={false} className="mt-2 flex gap-1.5">
          {Object.entries(others)
            .filter(([name]) => name !== "page")
            .map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
          {[
            ["minPrice", "Minimum price", "₹ Min", minPrice],
            ["maxPrice", "Maximum price", "₹ Max", maxPrice],
          ].map(([name, label, placeholder, value]) => (
            <input
              key={name}
              type="number"
              name={name}
              min="0"
              step="1"
              inputMode="numeric"
              aria-label={label}
              aria-invalid={Boolean(errors[name])}
              placeholder={placeholder}
              defaultValue={value}
              className={control}
            />
          ))}
          <button
            type="submit"
            className="cursor-pointer rounded-md border border-accent px-3 text-sm font-medium text-accent hover:bg-surface"
          >
            Go
          </button>
        </Form>
        {(errors.minPrice || errors.maxPrice) && (
          <p className="mt-1 text-sm text-danger">{errors.minPrice || errors.maxPrice}</p>
        )}
      </section>

      {facets.brands.length > 0 && (
        <section className={section}>
          <h2 className={heading}>Brand</h2>
          <ul className="max-h-60 overflow-y-auto">
            {facets.brands.map(({ name, count }) => (
              <Choice key={name} href={brandHref(name)} checked={selected.includes(name)} count={count}>
                {name}
              </Choice>
            ))}
          </ul>
        </section>
      )}

      <section className={section}>
        <h2 className={heading}>Customer rating</h2>
        {facets.hasRatings ? (
          <ul>
            {["4", "3"].map((stars) => (
              <Choice
                key={stars}
                checked={filters.minRating === stars}
                href={withFilters(filters, { minRating: filters.minRating === stars ? "" : stars })}
              >
                {stars}★ and above
              </Choice>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            No product has a rating yet. This filter starts working when they do.
          </p>
        )}
      </section>

      <section className={section}>
        <h2 className={heading}>Availability</h2>
        <ul>
          <Choice checked={filters.inStock === "1"} href={withFilters(filters, { inStock: filters.inStock ? "" : "1" })}>
            In stock only
          </Choice>
        </ul>
      </section>
    </div>
  );
}
