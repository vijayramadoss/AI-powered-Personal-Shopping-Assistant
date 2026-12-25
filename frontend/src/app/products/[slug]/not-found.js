import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-xl font-semibold">We could not find that product</h1>
      <p className="mt-2 text-muted">It may have been removed, or the address is wrong.</p>
      <Link href="/products" className="mt-4 inline-block font-medium text-accent">
        See all products
      </Link>
    </div>
  );
}
