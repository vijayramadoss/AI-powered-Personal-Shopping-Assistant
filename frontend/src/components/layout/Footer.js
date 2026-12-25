import Link from "next/link";
import { getCategories } from "@/lib/serverApi";
import { SITE_NAME, SUPPORT_EMAIL, SUPPORT_PHONE } from "@/lib/site";

function Column({ title, links }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm text-muted">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="hover:text-accent hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function Footer() {
  const categories = await getCategories().catch(() => []);

  return (
    <footer className="mt-12 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <Column
          title="Shop"
          links={[
            ["/products", "All products"],
            ...categories.map(({ name, slug }) => [`/products?category=${slug}`, name]),
          ]}
        />
        <Column
          title="Your account"
          links={[
            ["/orders", "Orders"],
            ["/cart", "Cart"],
            ["/wishlist", "Wishlist"],
            ["/preferences", "Shopping preferences"],
          ]}
        />
        <Column
          title="Customer support"
          links={[
            ["/help#delivery", "Delivery"],
            ["/help#returns", "Returns"],
            ["/help#warranty-claims", "Warranty claims"],
            ["/help#payment", "Payment"],
          ]}
        />
        <div>
          <h2 className="text-sm font-semibold">{SITE_NAME}</h2>
          <p className="mt-3 text-sm text-muted">
            A demonstration store for electronics. No payment is taken and nothing is shipped.
          </p>
          {SUPPORT_EMAIL && (
            <p className="mt-3 text-sm">
              <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
          )}
          {SUPPORT_PHONE && <p className="mt-1 text-sm">{SUPPORT_PHONE}</p>}
        </div>
      </div>
    </footer>
  );
}
