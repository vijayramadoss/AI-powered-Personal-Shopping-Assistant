import RequireAuth from "@/components/auth/RequireAuth";
import CartView from "@/components/cart/CartView";

export const metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <RequireAuth>
      <CartView />
    </RequireAuth>
  );
}
