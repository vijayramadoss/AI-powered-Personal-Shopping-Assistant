import RequireAuth from "@/components/auth/RequireAuth";
import CheckoutView from "@/components/order/CheckoutView";

export const metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <CheckoutView />
    </RequireAuth>
  );
}
