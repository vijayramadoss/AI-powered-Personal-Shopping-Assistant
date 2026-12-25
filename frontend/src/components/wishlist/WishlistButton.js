"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { HeartIcon } from "@/components/ui/Icons";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistButton({ product, withLabel = false, className = "" }) {
  const { user } = useAuth();
  const { products, add, remove } = useWishlist();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const saved = products?.some((item) => item.id === product.id) ?? false;

  async function handleClick() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await (saved ? remove(product.id) : add(product.id));
    } catch (caught) {
      setError(caught.message);
    }
    setBusy(false);
  }

  const action = saved ? "Remove from wishlist" : "Add to wishlist";

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-label={withLabel ? undefined : `${action}: ${product.name}`}
        title={action}
        className={`inline-flex cursor-pointer items-center gap-2 text-sm focus-visible:outline-2 focus-visible:outline-accent ${
          withLabel
            ? "rounded-sm hover:text-accent"
            : "size-9 justify-center rounded-full border border-line bg-white hover:border-muted"
        }`}
      >
        <HeartIcon className={`size-5 ${saved ? "text-deal" : ""}`} fill={saved ? "currentColor" : "none"} />
        {withLabel && (saved ? "In your wishlist" : action)}
      </button>
      {error && (
        <p role="alert" className="mt-1 rounded bg-white text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
