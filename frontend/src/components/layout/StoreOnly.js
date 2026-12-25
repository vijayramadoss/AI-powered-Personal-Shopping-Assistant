"use client";

import { usePathname } from "next/navigation";

// Logging in and registering show only the logo and the form.
const BARE_PAGES = ["/login", "/register"];

// Wrap the parts of the shop that those two pages leave out.
export default function StoreOnly({ children }) {
  return BARE_PAGES.includes(usePathname()) ? null : children;
}
