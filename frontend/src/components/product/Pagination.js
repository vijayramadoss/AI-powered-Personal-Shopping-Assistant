import Link from "next/link";
import { productsHref } from "@/lib/searchParams";

const style = "rounded-md border border-line px-4 py-2 text-sm hover:bg-surface";

export default function Pagination({ filters, page, pages }) {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pages" className="mt-10 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link className={style} href={productsHref({ ...filters, page: page - 1 })}>
          Previous
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted">
        Page {page} of {pages}
      </p>
      {page < pages ? (
        <Link className={style} href={productsHref({ ...filters, page: page + 1 })}>
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
