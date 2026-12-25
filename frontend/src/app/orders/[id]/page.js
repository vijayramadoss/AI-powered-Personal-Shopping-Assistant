import { Suspense } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import OrderDetails from "@/components/order/OrderDetails";

export const metadata = { title: "Order details" };

// The order id and ?placed=1 come from the address, which is only known in the
// browser, so Next.js asks for a Suspense boundary.
export default function OrderPage() {
  return (
    <Suspense>
      <RequireAuth>
        <OrderDetails />
      </RequireAuth>
    </Suspense>
  );
}
