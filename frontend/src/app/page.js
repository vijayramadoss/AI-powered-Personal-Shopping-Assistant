import Link from "next/link";
import { Suspense } from "react";
import ProductGrid, { ProductGridSkeleton } from "@/components/product/ProductGrid";
import { getProducts } from "@/lib/serverApi";

async function Featured() {
  const { products } = await getProducts({ sort: "featured", limit: 8 });
  if (products.length === 0) {
    return <p className="text-muted">There are no products yet. Run “npm run seed” in backend.</p>;
  }
  return <ProductGrid products={products} />;
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Laptops, phones and accessories</h1>
      <Link href="/products" className="mt-2 inline-block text-sm text-accent hover:underline">
        See all products
      </Link>

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-semibold">Featured products</h2>
        <Suspense fallback={<ProductGridSkeleton />}>
          <Featured />
        </Suspense>
      </section>
    </div>
  );
}
