import AccountDetails from "@/components/auth/AccountDetails";
import RequireAuth from "@/components/auth/RequireAuth";

export const metadata = { title: "Your account" };

export default function AccountPage() {
  return (
    <RequireAuth>
      <AccountDetails />
    </RequireAuth>
  );
}
