"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import StatusMessage from "@/components/ui/StatusMessage";
import { productApi } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import AddProduct from "./AddProduct";
import CompareTable from "./CompareTable";
import Explanation from "./Explanation";

const MAX = 3;

// The chosen products live in the address, so a comparison can be shared.
export default function CompareView() {
  const p = useSearchParams().get("p") ?? "";

  if (!p) {
    return (
      <p className="mt-4">
        Open a product and choose “Compare with another product”.{" "}
        <Link href="/products" className="text-accent underline">
          Browse products
        </Link>
      </p>
    );
  }
  // The key starts everything afresh when the list of products changes.
  return <Comparison key={p} slugs={p.split(",").filter(Boolean)} />;
}

function Comparison({ slugs }) {
  const router = useRouter();
  const list = slugs.join(",");
  const load = useCallback(() => productApi.compare(list.split(",")), [list]);
  const { data, error, retry } = useLoad(load);

  const show = (next) => router.replace(next.length ? `/compare?p=${next.join(",")}` : "/compare");

  if (error) {
    return (
      <StatusMessage onRetry={error.status >= 500 || error.status === 0 ? retry : undefined}>
        {error.fields?.p ?? error.message}{" "}
        <Link href="/compare" className="text-accent underline">
          Start again
        </Link>
      </StatusMessage>
    );
  }
  if (!data) return <StatusMessage>Loading…</StatusMessage>;

  return (
    <>
      <CompareTable
        products={data.products}
        rows={data.rows}
        onRemove={(slug) => show(slugs.filter((s) => s !== slug))}
      />
      {data.products.length < MAX && (
        <AddProduct category={data.category} chosen={slugs} onAdd={(slug) => show([...slugs, slug])} />
      )}
      {data.products.length > 1 && <Explanation slugs={slugs} />}
    </>
  );
}
