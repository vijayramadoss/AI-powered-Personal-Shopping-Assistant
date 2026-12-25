import { Suspense } from "react";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";
import ProductListing from "@/components/product/ProductListing";

export const metadata = { title: "Products" };

export default function ProductsPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductListing searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
