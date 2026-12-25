import Link from "next/link";
import { getCategories, getProducts } from "@/lib/serverApi";
import { readFilters } from "@/lib/searchParams";
import Pagination from "./Pagination";
import ProductFilters from "./ProductFilters";
import ProductGrid from "./ProductGrid";

export default async function ProductListing({ searchParams }) {
  const filters = readFilters(await searchParams);
  const [categories, result] = await Promise.all([getCategories(), getProducts(filters)]);

  const category = categories.find((item) => item.slug === filters.category);
  const title = filters.q ? `Results for “${filters.q}”` : (category?.name ?? "All products");

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {result.status !== 400 && (
        <p className="mt-1 text-sm text-muted">
          {result.total} {result.total === 1 ? "product" : "products"}
        </p>
      )}
      {result.correctedQuery && (
        <p className="mt-2 text-sm">
          Nothing matched as typed, so these are results for{" "}
          <span className="font-medium">“{result.correctedQuery}”</span>.
        </p>
      )}
      {result.nearest && (
        <p className="mt-2 text-sm">Nothing has that exact name. Did you mean one of these?</p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[14rem_1fr]">
        <ProductFilters filters={filters} categories={categories} errors={result.fields} />

        <div>
          {result.status === 400 && <p className="text-danger">{result.message}.</p>}

          {result.status !== 400 && result.products.length === 0 && (
            <div className="rounded-md border border-line px-4 py-16 text-center">
              <p className="font-medium">No products match these choices</p>
              <p className="mt-1 text-sm text-muted">Try a higher price limit or fewer words.</p>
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
    </>
  );
}
