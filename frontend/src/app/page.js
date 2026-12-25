import { Suspense } from "react";
import Home from "@/components/home/Home";
import { ProductGridSkeleton } from "@/components/product/ProductGrid";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <Suspense fallback={<ProductGridSkeleton />}>
        <Home />
      </Suspense>
    </div>
  );
}
