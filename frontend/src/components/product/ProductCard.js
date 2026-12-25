import Image from "next/image";
import Link from "next/link";
import WishlistButton from "@/components/wishlist/WishlistButton";
import Price from "./Price";
import Rating from "./Rating";

export default function ProductCard({ product }) {
  // The heart sits beside the link, not inside it: a button cannot be part of a link.
  return (
    <div className="relative">
      <Link href={`/products/${product.slug}`} className="group block rounded-md">
        <div className="overflow-hidden rounded-md border border-line bg-surface">
          <Image
            src={product.image}
            alt=""
            width={400}
            height={320}
            className="aspect-5/4 w-full object-cover"
          />
        </div>
        <h3 className="mt-3 text-sm font-medium group-hover:text-accent group-hover:underline">
          {product.name}
        </h3>
        <Rating value={product.rating} count={product.ratingCount} />
        <Price product={product} />
        {!product.inStock && <p className="text-sm text-danger">Out of stock</p>}
      </Link>
      <WishlistButton product={product} className="absolute right-2 top-2" />
    </div>
  );
}
