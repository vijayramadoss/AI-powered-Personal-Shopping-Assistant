import { Suspense } from "react";
import ProductEditor from "@/components/admin/ProductEditor";

export default function EditProductPage() {
  // The id comes from the address, which is only known in the browser.
  return (
    <Suspense>
      <ProductEditor />
    </Suspense>
  );
}
