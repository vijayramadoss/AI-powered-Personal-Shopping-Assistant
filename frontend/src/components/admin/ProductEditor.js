"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import StatusMessage from "@/components/ui/StatusMessage";
import { adminApi } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import ProductForm from "./ProductForm";

// Loads what the form needs: the choices, and the product when editing.
export default function ProductEditor() {
  const { id } = useParams();
  const router = useRouter();
  // Changes after each new product, so the next one starts from an empty form.
  const [round, setRound] = useState(0);

  const load = useCallback(async () => {
    const [options, found] = await Promise.all([
      adminApi.productOptions(),
      id ? adminApi.product(id) : null,
    ]);
    return { options, product: found?.product ?? null, id };
  }, [id]);
  const { data, error, retry } = useLoad(load);

  if (error) {
    return <StatusMessage onRetry={error.status === 404 ? undefined : retry}>{error.message}</StatusMessage>;
  }
  // The id check stops another product flashing up while this one loads.
  if (!data || data.id !== id) return <StatusMessage>Loading</StatusMessage>;

  return (
    <ProductForm
      key={data.product ? `${data.product.id}-${data.product.updatedAt}` : round}
      product={data.product}
      options={data.options}
      onSaved={() => {
        setRound((n) => n + 1);
        router.push("/admin/products");
      }}
    />
  );
}
