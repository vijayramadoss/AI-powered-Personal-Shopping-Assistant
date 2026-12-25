"use client";

import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { CartIcon, HeartIcon, SearchIcon, UserIcon } from "@/components/ui/Icons";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { SITE_NAME } from "@/lib/site";
import AccountMenu from "./AccountMenu";

function IconLink({ href, label, count, children }) {
  return (
    <Link
      href={href}
      aria-label={count ? `${label}, ${count} ${count === 1 ? "item" : "items"}` : label}
      className="flex items-center gap-2 rounded-sm py-2 text-sm hover:text-accent"
    >
      <span className="relative">
        {children}
        {count > 0 && (
          <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-deal px-1 text-[10px] font-semibold text-white">
            {count}
          </span>
        )}
      </span>
      <span className="hidden md:inline">{label}</span>
    </Link>
  );
}

export default function Header() {
  const { cart } = useCart();
  const { products: wishlist } = useWishlist();
  const [failed, setFailed] = useState(false);

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 sm:flex-nowrap sm:px-6 lg:gap-x-10">
        <Link href="/" className="text-xl font-bold tracking-tight text-accent">
          {SITE_NAME}
        </Link>

        {/* Full width on its own row on phones, in the middle otherwise. */}
        <Form
          action="/products"
          role="search"
          className="order-last flex w-full overflow-hidden rounded-md border border-line focus-within:border-accent sm:order-none sm:flex-1"
        >
          <input
            type="search"
            name="q"
            maxLength={80}
            aria-label="Search products"
            placeholder="Search for phones, laptops, headphones"
            className="h-10 min-w-0 flex-1 px-3 text-base outline-none sm:text-sm"
          />
          <button
            type="submit"
            aria-label="Search"
            className="flex w-12 cursor-pointer items-center justify-center bg-accent text-white hover:bg-accent-dark"
          >
            <SearchIcon />
          </button>
        </Form>

        <nav aria-label="Account" className="ml-auto flex shrink-0 items-center gap-4 lg:gap-7">
          <AccountMenu icon={<UserIcon />} onError={setFailed} />
          <IconLink href="/wishlist" label="Wishlist" count={wishlist?.length}>
            <HeartIcon />
          </IconLink>
          <IconLink href="/cart" label="Cart" count={cart?.count}>
            <CartIcon />
          </IconLink>
        </nav>
      </div>
      {failed && (
        <p role="alert" className="border-t border-line px-4 py-2 text-center text-sm text-danger">
          We could not log you out. Please try again.
        </p>
      )}
    </header>
  );
}
