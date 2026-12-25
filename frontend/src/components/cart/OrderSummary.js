import { formatPrice } from "@/lib/format";

export default function OrderSummary({ count, total, children }) {
  return (
    <section aria-label="Order summary" className="h-fit rounded-md border border-line p-5">
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>
            {count} {count === 1 ? "item" : "items"}
          </dt>
          <dd>{formatPrice(total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Delivery</dt>
          <dd>Free</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      {children}
    </section>
  );
}
