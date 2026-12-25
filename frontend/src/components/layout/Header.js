"use client";

import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { SITE_NAME } from "@/lib/site";

const linkStyle = "rounded-sm text-sm hover:text-accent";

export default function Header() {
  const { user, status, logout } = useAuth();
  const { cart } = useCart();
  const [failed, setFailed] = useState(false);

  async function handleLogout() {
    setFailed(false);
    try {
      await logout();
    } catch {
      setFailed(true);
    }
  }

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-8 px-4 py-3 sm:flex-nowrap sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {SITE_NAME}
        </Link>

        {/* Full width on its own row on phones, between the name and the links otherwise. */}
        <Form action="/products" role="search" className="order-last w-full sm:order-none sm:max-w-md">
          <input
            type="search"
            name="q"
            maxLength={80}
            aria-label="Search products"
            placeholder="Search products"
            className="h-10 w-full rounded-md border border-line px-3 text-base focus:outline-2 focus:outline-accent sm:text-sm"
          />
        </Form>

        <nav aria-label="Account" className="ml-auto flex shrink-0 items-center gap-3 sm:gap-5">
          {status === "ready" && user && (
            <>
              <Link href="/account" className={`${linkStyle} max-w-20 truncate sm:max-w-40`}>
                {user.name}
              </Link>
              {/* On phones, orders are reached from the account page. */}
              <Link href="/orders" className={`${linkStyle} hidden sm:block`}>
                Orders
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className={`${linkStyle} hidden sm:block`}>
                  Admin
                </Link>
              )}
              <Link href="/cart" className={linkStyle}>
                Cart{cart?.count ? ` (${cart.count})` : ""}
              </Link>
              <button type="button" onClick={handleLogout} className={`${linkStyle} cursor-pointer`}>
                Log out
              </button>
            </>
          )}
          {status !== "loading" && !user && (
            <>
              <Link href="/login" className={linkStyle}>
                Log in
              </Link>
              <Link href="/register" className={`${linkStyle} font-medium text-accent`}>
                Register
              </Link>
            </>
          )}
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
