import { Suspense } from "react";
import AdminNav from "@/components/admin/AdminNav";
import RequireAdmin from "@/components/admin/RequireAdmin";
import RequireAuth from "@/components/auth/RequireAuth";

export const metadata = { title: "Store admin" };

// Every page under /admin gets the same checks and tabs. The pages themselves
// hold no data; the backend refuses anyone who is not an admin.
export default function AdminLayout({ children }) {
  return (
    <Suspense>
      <RequireAuth>
        <RequireAdmin>
          <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
            <AdminNav />
            {children}
          </div>
        </RequireAdmin>
      </RequireAuth>
    </Suspense>
  );
}
