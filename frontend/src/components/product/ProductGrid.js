import ProductCard from "./ProductCard";

export default function ProductGrid({ products }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

// Grey placeholders shown while products load.
export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div role="status">
      <span className="sr-only">Loading products</span>
      <div className="grid grid-cols-2 gap-2 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }, (_, index) => (
          <div key={index}>
            <div className="aspect-5/4 rounded-md bg-surface" />
            <div className="mt-3 h-4 w-3/4 rounded bg-surface" />
            <div className="mt-2 h-4 w-1/3 rounded bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
