import Link from "next/link";

export default function EmptyCart() {
  return (
    <div className="mt-6 rounded-md border border-line px-4 py-16 text-center">
      <p className="font-medium">Your cart is empty</p>
      <Link href="/products" className="mt-3 inline-block text-sm font-medium text-accent">
        Browse products
      </Link>
    </div>
  );
}
