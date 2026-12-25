import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { getHome } from "@/lib/serverApi";
import ProductRow from "./ProductRow";
import Recommended from "./Recommended";

// The banner features the newest phone or laptop, with its real price.
function Banner({ product }) {
  if (!product) return null;

  return (
    <section className="grid items-center gap-6 rounded-md bg-accent px-6 py-6 text-white sm:grid-cols-[1fr_auto] sm:px-10">
      <div>
        <p className="text-sm text-white/75">New in {product.category.name.toLowerCase()}</p>
        <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{product.name}</h1>
        <p className="mt-2 text-lg">{formatPrice(product.price)}</p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
          <Link
            href={`/products/${product.slug}`}
            className="rounded-md bg-white px-5 py-2.5 text-accent hover:bg-surface"
          >
            View product
          </Link>
          <Link
            href={`/products?category=${product.category.slug}`}
            className="rounded-md border border-white/50 px-5 py-2.5 hover:border-white"
          >
            All {product.category.name.toLowerCase()}
          </Link>
        </div>
      </div>
      <Image
        src={product.image}
        alt=""
        width={400}
        height={320}
        loading="eager"
        className="w-full max-w-72 justify-self-center rounded-md sm:w-72"
      />
    </section>
  );
}

function Categories({ categories }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 border-b border-line pb-2 text-lg font-semibold">Shop by category</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map(({ name, slug, count, image, fromPrice }) => (
          <li key={slug}>
            <Link
              href={`/products?category=${slug}`}
              className="block overflow-hidden rounded-md border border-line hover:border-muted"
            >
              {image && (
                <Image src={image} alt="" width={400} height={320} className="aspect-5/4 w-full object-cover" />
              )}
              <div className="border-t border-line px-3 py-2">
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted">
                  {count} {count === 1 ? "product" : "products"}, from {formatPrice(fromPrice)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Home() {
  const { categories, deals, bestSellers, trending, recent } = await getHome();

  if (categories.length === 0) {
    return <p className="text-muted">There are no products yet. Run “npm run seed” in backend.</p>;
  }

  const featured =
    recent.find((p) => ["smartphones", "laptops"].includes(p.category.slug)) ?? recent[0];

  return (
    <>
      <Banner product={featured} />
      <Categories categories={categories} />
      <ProductRow title="Deals" products={deals} />
      <ProductRow title="Best sellers" note="Ordered most often" products={bestSellers} />
      <ProductRow title="Trending now" note="Popular in the last two weeks" products={trending} />
      <ProductRow title="Recently added" products={recent} href="/products?sort=newest" />
      <Recommended />
    </>
  );
}
