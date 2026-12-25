import Link from "next/link";

// A table does not fit in the panel, so it opens as a page.
export default function CompareLink({ products, onOpen }) {
  const sameCategory = new Set(products.map((p) => p.categoryId)).size === 1;
  if (products.length < 2 || !sameCategory) return null;

  return (
    <p className="border-t border-line pt-3">
      <Link
        href={`/compare?p=${products.map((p) => p.slug).join(",")}`}
        onClick={onOpen}
        className="text-accent underline"
      >
        Compare these side by side
      </Link>
    </p>
  );
}
