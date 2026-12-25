import { Suspense } from "react";
import ProductDetails from "@/components/product/ProductDetails";
import StatusMessage from "@/components/ui/StatusMessage";
import { getProduct } from "@/lib/serverApi";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { product } = await getProduct(slug);
  return { title: product?.name ?? "Product not found" };
}

export default function ProductPage({ params }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Suspense fallback={<StatusMessage>Loading product</StatusMessage>}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}
