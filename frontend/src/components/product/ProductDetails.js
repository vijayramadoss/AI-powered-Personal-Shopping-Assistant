import Image from "next/image";
import Link from "next/link";
import BuyBox from "@/components/cart/BuyBox";
import WishlistButton from "@/components/wishlist/WishlistButton";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/serverApi";
import AskQuestion from "./AskQuestion";
import Price from "./Price";
import ProductGrid from "./ProductGrid";
import Rating from "./Rating";

const LOW_STOCK = 5;

function Stock({ stock }) {
  if (stock === 0) return <p className="mt-1 text-sm text-danger">Out of stock</p>;
  if (stock <= LOW_STOCK) return <p className="mt-1 text-sm text-deal">Only {stock} left</p>;
  return <p className="mt-1 text-sm text-success">In stock</p>;
}

function Section({ title, children }) {
  return (
    <section className="mt-8 rounded-md border border-line">
      <h2 className="border-b border-line px-4 py-3 text-base font-semibold">{title}</h2>
      <div className="px-4 py-3">{children}</div>
    </section>
  );
}

export default async function ProductDetails({ params }) {
  const { slug } = await params;
  const { product, related, status } = await getProduct(slug);
  if (status) notFound();

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-accent">
          {product.category.name}
        </Link>
        <span aria-hidden="true"> / </span>
        {product.name}
      </nav>

      <div className="mt-4 grid items-start gap-6 md:grid-cols-[1.1fr_1fr] lg:gap-10">
        {/* Stays in view on wide screens while the details are read. */}
        <div className="relative overflow-hidden rounded-md border border-line bg-surface md:sticky md:top-4">
          <Image
            src={product.image}
            alt={product.name}
            width={400}
            height={320}
            loading="eager"
            className="h-auto w-full"
          />
          <WishlistButton product={product} className="absolute top-3 right-3" />
        </div>

        <div>
          <p className="text-sm text-muted">{product.brand}</p>
          <h1 className="mt-0.5 text-2xl font-semibold">{product.name}</h1>
          <div className="mt-1">
            <Rating value={product.rating} count={product.ratingCount} />
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <Price product={product} size="large" />
            <Stock stock={product.stock} />
          </div>

          {/* The key gives each product its own quantity. */}
          <BuyBox
            key={product.slug}
            product={{ id: product.id, slug: product.slug, stock: product.stock, inStock: product.inStock }}
          />

          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <Link href={`/compare?p=${product.slug}`} className="font-medium text-accent hover:underline">
              Compare with another product
            </Link>
            <Link href="/help#delivery" className="font-medium text-accent hover:underline">
              Delivery and returns
            </Link>
          </p>

          <div className="mt-5 border-t border-line pt-4">
            <h2 className="text-base font-semibold">About this product</h2>
            <p className="mt-2 text-sm leading-relaxed">{product.description}</p>
            {product.usageTags.length > 0 && (
              <p className="mt-2 text-sm text-muted">Good for: {product.usageTags.join(", ")}</p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-3xl">
        <Section title="Specifications">
          <dl className="divide-y divide-line">
            {product.specs.map((spec) => (
              <div key={spec.key} className="grid grid-cols-[9rem_1fr] gap-4 py-2.5 text-sm sm:grid-cols-[13rem_1fr]">
                <dt className="text-muted">{spec.label}</dt>
                <dd className="min-w-0 break-words">{spec.display}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Ratings and reviews">
          {product.ratingCount > 0 ? (
            <Rating value={product.rating} count={product.ratingCount} />
          ) : (
            <p className="text-sm text-muted">This product has no ratings or reviews yet.</p>
          )}
        </Section>

        {/* The key gives each product its own empty question box. */}
        <AskQuestion key={product.slug} slug={product.slug} />
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 border-b border-line pb-2 text-lg font-semibold">
            More {product.category.name.toLowerCase()}
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
