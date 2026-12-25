"use client";

import Link from "next/link";
import ProductGrid, { ProductGridSkeleton } from "@/components/product/ProductGrid";
import StatusMessage from "@/components/ui/StatusMessage";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistView() {
  const { products, error, reload } = useWishlist();

  if (error) return <StatusMessage onRetry={reload}>We could not load your wishlist.</StatusMessage>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-xl font-semibold">Your wishlist</h1>
      {!products && <ProductGridSkeleton count={4} />}
      {products?.length === 0 && (
        <div className="rounded-md border border-line px-4 py-16 text-center">
          <p className="font-medium">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-muted">Tap the heart on a product to keep it here.</p>
          <Link href="/products" className="mt-4 inline-block text-sm font-medium text-accent">
            Browse products
          </Link>
        </div>
      )}
      {products?.length > 0 && <ProductGrid products={products} />}
    </div>
  );
}
