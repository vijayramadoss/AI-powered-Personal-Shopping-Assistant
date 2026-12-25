"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { storeApi } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import ProductRow from "./ProductRow";

function ForCustomer() {
  const load = useCallback(() => storeApi.recommended(), []);
  const { data } = useLoad(load);

  // An extra on this page, so nothing is shown while loading or if it fails.
  if (!data) return null;
  if (data.products.length === 0) {
    return (
      <p className="mt-10 rounded-md border border-line px-4 py-3 text-sm">
        <Link href="/preferences" className="font-medium text-accent hover:underline">
          Save your shopping preferences
        </Link>{" "}
        to see products picked for you here.
      </p>
    );
  }
  return (
    <ProductRow
      title="Recommended for you"
      note="Based on your shopping preferences"
      products={data.products}
    />
  );
}

export default function Recommended() {
  const { user } = useAuth();
  // The key stops one account's list showing to the next.
  return user ? <ForCustomer key={user.id} /> : null;
}
