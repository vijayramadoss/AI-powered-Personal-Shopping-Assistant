import Image from "next/image";
import Link from "next/link";
import CardCartButton from "@/components/cart/CardCartButton";
import WishlistButton from "@/components/wishlist/WishlistButton";
import Price from "./Price";
import Rating from "./Rating";

const LOW_STOCK = 5;

function Stock({ stock }) {
  if (stock === 0) return <p className="text-xs text-danger">Out of stock</p>;
  if (stock <= LOW_STOCK) return <p className="text-xs text-deal">Only {stock} left</p>;
  return <p className="text-xs text-success">In stock</p>;
}

export default function ProductCard({ product }) {
  return (
    // The heart and the cart button sit beside the link, not inside it: a button
    // cannot be part of a link.
    <article className="relative flex h-full flex-col overflow-hidden rounded-md border border-line bg-white hover:border-muted/50 hover:shadow-sm">
      <Link href={`/products/${product.slug}`} className="group flex flex-1 flex-col">
        <div className="border-b border-line bg-surface">
          <Image src={product.image} alt="" width={400} height={320} className="aspect-5/4 w-full object-cover" />
        </div>
        <div className="flex flex-1 flex-col gap-0.5 px-2.5 pt-2.5 sm:px-3">
          <p className="truncate text-xs text-muted">{product.brand}</p>
          <h3 className="line-clamp-2 min-h-[2.75em] text-sm leading-snug font-medium group-hover:text-accent">
            {product.name}
          </h3>
          <Rating value={product.rating} count={product.ratingCount} />
          <Price product={product} />
          <Stock stock={product.stock} />
        </div>
      </Link>
      <div className="px-2.5 pt-2 pb-2.5 sm:px-3 sm:pb-3">
        <CardCartButton product={product} />
      </div>
      <WishlistButton product={product} className="absolute top-2 right-2" />
    </article>
  );
}
