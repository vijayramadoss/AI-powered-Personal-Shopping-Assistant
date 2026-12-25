import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";

// A titled row of up to five products. Shows nothing when there is nothing.
export default function ProductRow({ title, products, href, note }) {
  if (!products?.length) return null;

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-2">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {note && <p className="text-sm text-muted">{note}</p>}
        </div>
        {href && (
          <Link href={href} className="shrink-0 text-sm font-medium text-accent hover:underline">
            View all
          </Link>
        )}
      </div>
      {/* Scrolls sideways on phones, five across on wide screens. */}
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
        {products.map((product) => (
          <li key={product.id} className="w-44 shrink-0 snap-start sm:w-auto">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
