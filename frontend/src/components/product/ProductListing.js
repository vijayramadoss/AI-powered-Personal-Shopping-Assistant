import Link from "next/link";
import { getCategories, getProducts } from "@/lib/serverApi";
import { readFilters } from "@/lib/searchParams";
import FilterChips, { activeFilters, clearedHref } from "./FilterChips";
import FilterDrawer from "./FilterDrawer";
import Pagination from "./Pagination";
import ProductFilters from "./ProductFilters";
import ProductGrid from "./ProductGrid";
import SortSelect from "./SortSelect";

export default async function ProductListing({ searchParams }) {
  const filters = readFilters(await searchParams);
  const [categories, result] = await Promise.all([getCategories(), getProducts(filters)]);

  const category = categories.find((item) => item.slug === filters.category);
  const title = filters.q ? `Results for “${filters.q}”` : (category?.name ?? "All products");
  const invalid = result.status === 400;
  // A request the backend refused has no counts, so the categories are listed plain.
  const facets = result.facets ?? { categories, brands: [], hasRatings: false };
  const total = result.total ?? 0;

  const panel = <ProductFilters filters={filters} facets={facets} errors={result.fields} />;

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>
        <span aria-hidden="true"> / </span>
        {category?.name ?? "Products"}
      </nav>

      <div className="mt-2 mb-4 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {!invalid && (
            <p className="text-sm text-muted">
              {total} {total === 1 ? "product" : "products"}
            </p>
          )}
        </div>
        <SortSelect
          filters={filters}
          hasRatings={facets.hasRatings}
          className="hidden rounded-md border border-line px-3 py-1 lg:flex"
        />
      </div>

      {result.correctedQuery && (
        <p className="mb-3 text-sm">
          Nothing matched as typed, so these are results for{" "}
          <span className="font-medium">“{result.correctedQuery}”</span>.
        </p>
      )}
      {result.nearest && <p className="mb-3 text-sm">Nothing has that exact name. Did you mean one of these?</p>}

      <div className="grid gap-6 lg:grid-cols-[14.5rem_minmax(0,1fr)]">
        <aside aria-label="Filter products" className="hidden self-start rounded-md border border-line lg:block">
          {panel}
        </aside>

        <div>
          <FilterChips filters={filters} />
          {invalid && <p className="text-danger">{result.message}.</p>}

          {!invalid && result.products.length === 0 && (
            <div className="rounded-md border border-line px-4 py-16 text-center">
              <p className="font-medium">No products match these choices</p>
              <p className="mt-1 text-sm text-muted">Remove a filter or search with fewer words.</p>
              <Link href="/products" className="mt-4 inline-block text-sm font-medium text-accent">
                See all products
              </Link>
            </div>
          )}

          {result.products?.length > 0 && (
            <>
              <h2 className="sr-only">Products</h2>
              <ProductGrid products={result.products} />
              <Pagination filters={filters} page={result.page} pages={result.pages} />
            </>
          )}
        </div>
      </div>

      {/* Stays at the bottom of the screen while the list is in view. */}
      <div className="sticky bottom-0 z-10 -mx-4 mt-4 grid grid-cols-2 divide-x divide-line border-y border-line bg-white sm:-mx-6 lg:hidden">
        <FilterDrawer count={activeFilters(filters).length} total={total} clearHref={clearedHref(filters)}>
          {panel}
        </FilterDrawer>
        <SortSelect filters={filters} hasRatings={facets.hasRatings} />
      </div>
    </>
  );
}
