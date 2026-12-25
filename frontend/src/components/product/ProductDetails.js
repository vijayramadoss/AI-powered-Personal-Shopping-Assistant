import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/cart/AddToCartButton";
import WishlistButton from "@/components/wishlist/WishlistButton";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/serverApi";
import AskQuestion from "./AskQuestion";
import Price from "./Price";
import ProductGrid from "./ProductGrid";
import Rating from "./Rating";

const LOW_STOCK = 5;

function stockMessage(stock) {
  if (stock === 0) return "Out of stock";
  return stock <= LOW_STOCK ? `Only ${stock} left` : "In stock";
}

export default async function ProductDetails({ params }) {
  const { slug } = await params;
  const { product, related, status } = await getProduct(slug);
  if (status) notFound();

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/products" className="hover:text-accent">
          Products
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-accent">
          {product.category.name}
        </Link>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-14">
        <Image
          src={product.image}
          alt={product.name}
          width={400}
          height={320}
          loading="eager"
          className="h-auto w-full rounded-md border border-line"
        />
        <div>
          <p className="text-sm text-muted">{product.brand}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{product.name}</h1>
          <div className="mt-2">
            <Rating value={product.rating} count={product.ratingCount} />
          </div>
          <div className="mt-5">
            <Price product={product} size="large" />
          </div>
          <p className={`mt-1 text-sm ${product.inStock ? "text-accent" : "text-danger"}`}>
            {stockMessage(product.stock)}
          </p>
          <AddToCartButton product={{ id: product.id, slug: product.slug, inStock: product.inStock }} />
          <div className="mt-3">
            <WishlistButton product={product} withLabel />
          </div>
          <p className="mt-3">
            <Link href={`/compare?p=${product.slug}`} className="text-sm text-accent underline">
              Compare with another product
            </Link>
          </p>
          <p className="mt-6 leading-relaxed">{product.description}</p>
          {product.usageTags.length > 0 && (
            <p className="mt-4 text-sm text-muted">Good for: {product.usageTags.join(", ")}</p>
          )}
        </div>
      </div>

      <section className="mt-14 max-w-2xl">
        <h2 className="text-lg font-semibold">Specifications</h2>
        <dl className="mt-3 divide-y divide-line border-y border-line">
          {product.specs.map((spec) => (
            <div key={spec.key} className="flex gap-4 py-3 text-sm">
              <dt className="w-44 shrink-0 text-muted">{spec.label}</dt>
              <dd className="min-w-0">{spec.display}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* The key gives each product its own empty question box. */}
      <AskQuestion key={product.slug} slug={product.slug} />

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-lg font-semibold">More {product.category.name.toLowerCase()}</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
