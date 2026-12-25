import { formatPrice } from "@/lib/format";

// MRP and discount appear only when the backend sends them.
export default function Price({ product, size }) {
  return (
    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
      <span className={size === "large" ? "text-2xl font-semibold" : "font-semibold"}>
        {formatPrice(product.price)}
      </span>
      {product.mrp && (
        <>
          <s className="text-sm text-muted">
            <span className="sr-only">MRP </span>
            {formatPrice(product.mrp)}
          </s>
          <span className="text-sm font-medium text-deal">{product.discount}% off</span>
        </>
      )}
    </p>
  );
}
