import Link from "next/link";
import AssistantButton from "@/components/assistant/AssistantButton";
import { getCategories } from "@/lib/serverApi";

export default async function CategoryNav() {
  // The menu is not essential, so a backend problem must not break every page.
  const categories = await getCategories().catch(() => []);

  return (
    <nav aria-label="Categories" className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 text-sm sm:px-6">
        <ul className="flex min-w-0 flex-1 gap-6 overflow-x-auto whitespace-nowrap">
          {[{ name: "All products", slug: "" }, ...categories].map(({ name, slug }) => (
            <li key={slug} className="shrink-0">
              <Link
                href={slug ? `/products?category=${slug}` : "/products"}
                className="block py-2 text-ink hover:text-accent"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
        <AssistantButton />
      </div>
    </nav>
  );
}
