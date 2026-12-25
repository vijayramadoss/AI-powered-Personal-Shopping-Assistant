import Form from "next/form";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { productsHref } from "@/lib/searchParams";
import SortSelect from "./SortSelect";

const control = "mt-1.5 h-10 w-full rounded-md border border-line bg-white px-3 text-sm";

// Submitting puts the choices in the address (?category=laptops&maxPrice=65000),
// so a filtered page can be bookmarked and the back button works.
export default function ProductFilters({ filters, categories, errors = {} }) {
  return (
    // The key resets the fields whenever the address changes.
    <Form
      action="/products"
      key={productsHref(filters)}
      aria-label="Filter products"
      className="grid grid-cols-2 content-start gap-4 lg:grid-cols-1"
    >
      {filters.q && <input type="hidden" name="q" value={filters.q} />}

      <label className="text-sm font-medium">
        Category
        <select name="category" defaultValue={filters.category ?? ""} className={control}>
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label className="text-sm font-medium">
        Sort by
        <SortSelect name="sort" defaultValue={filters.sort ?? "featured"} className={control}>
          <option value="featured">Featured</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="rating">Rating</option>
          <option value="newest">Newest</option>
        </SortSelect>
      </label>

      {[
        ["minPrice", "Minimum price (₹)"],
        ["maxPrice", "Maximum price (₹)"],
      ].map(([name, label]) => (
        <label key={name} className="text-sm font-medium">
          {label}
          <input
            type="number"
            name={name}
            min="0"
            step="1"
            inputMode="numeric"
            defaultValue={filters[name] ?? ""}
            aria-invalid={Boolean(errors[name])}
            className={control}
          />
          {errors[name] && <span className="mt-1 block text-danger">{errors[name]}</span>}
        </label>
      ))}

      <Button type="submit">Apply filters</Button>
      <Link href="/products" className="self-center text-center text-sm text-muted hover:text-accent">
        Clear all
      </Link>
    </Form>
  );
}
