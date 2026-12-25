"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";

const MAX_PER_ITEM = 10;

export default function CartLine({ item }) {
  const { updateItem, removeItem, reload } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // The current quantity stays in the list even if stock has since dropped.
  const max = Math.max(item.quantity, Math.min(item.stock, MAX_PER_ITEM));

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (caught) {
      setError(caught.message);
      reload();
    }
    setBusy(false);
  }

  return (
    <li className="flex gap-4 py-5">
      <Image
        src={item.image}
        alt=""
        width={400}
        height={320}
        className="h-20 w-25 shrink-0 rounded-md border border-line object-cover"
      />
      <div className="min-w-0 flex-1">
        <Link href={`/products/${item.slug}`} className="font-medium hover:text-accent">
          {item.name}
        </Link>
        <p className="text-sm text-muted">{formatPrice(item.price)} each</p>
        {item.problem && <p className="text-sm text-danger">{item.problem}</p>}

        <div className="mt-2 flex items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            Quantity
            <select
              value={item.quantity}
              disabled={busy}
              onChange={(event) => run(() => updateItem(item.productId, Number(event.target.value)))}
              className="h-9 rounded-md border border-line bg-white px-2"
            >
              {Array.from({ length: max }, (_, index) => (
                <option key={index + 1}>{index + 1}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => removeItem(item.productId))}
            className="cursor-pointer text-muted underline hover:text-danger"
          >
            Remove
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
      <p className="shrink-0 font-semibold">{formatPrice(item.lineTotal)}</p>
    </li>
  );
}
