import RequireAuth from "@/components/auth/RequireAuth";
import WishlistView from "@/components/wishlist/WishlistView";

export const metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <RequireAuth>
      <WishlistView />
    </RequireAuth>
  );
}
