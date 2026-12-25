import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import Rating from "./Rating";

export default function ProductCard({ product }) {
  return (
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
      <p className="mt-1 font-semibold">{formatPrice(product.price)}</p>
      {!product.inStock && <p className="text-sm text-danger">Out of stock</p>}
    </Link>
  );
}
