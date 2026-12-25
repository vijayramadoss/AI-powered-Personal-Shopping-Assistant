import Image from "next/image";
import Link from "next/link";
import Rating from "@/components/product/Rating";
import { formatPrice } from "@/lib/format";

// Name, price and rating come from the database. Only "reason" is written by the AI.
export default function RecommendedProduct({ product, onOpen }) {
  return (
    <li className="border-t border-line py-3">
      <Link href={`/products/${product.slug}`} onClick={onOpen} className="group flex gap-3">
        <Image
          src={product.image}
          alt=""
          width={80}
          height={64}
          className="h-16 w-20 shrink-0 rounded-md border border-line object-cover"
        />
        <span className="min-w-0">
          <span className="block font-medium group-hover:text-accent group-hover:underline">
            {product.name}
          </span>
          <Rating value={product.rating} count={product.ratingCount} />
          <span className="block font-semibold">{formatPrice(product.price)}</span>
          {!product.inStock && <span className="block text-danger">Out of stock</span>}
        </span>
      </Link>
      {product.reason && <p className="mt-2 text-muted">{product.reason}</p>}
    </li>
  );
}
