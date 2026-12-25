import RequireAuth from "@/components/auth/RequireAuth";
import OrderList from "@/components/order/OrderList";

export const metadata = { title: "Your orders" };

export default function OrdersPage() {
  return (
    <RequireAuth>
      <OrderList />
    </RequireAuth>
  );
}
