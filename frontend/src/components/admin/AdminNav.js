"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/admin", "Overview"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/orders", "Orders"],
];

export default function AdminNav() {
  const pathname = usePathname();
  const isCurrent = (href) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <nav aria-label="Admin" className="mb-8 flex gap-6 overflow-x-auto border-b border-line text-sm">
      {TABS.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={isCurrent(href) ? "page" : undefined}
          className={`-mb-px border-b-2 py-2.5 ${
            isCurrent(href) ? "border-accent font-medium text-ink" : "border-transparent text-muted"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
