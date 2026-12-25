"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import StatusMessage from "@/components/ui/StatusMessage";
import { useAuth } from "@/context/AuthContext";

// Hides a page from logged-out visitors. This is for convenience only:
// the real protection is requireAuth in the backend.
export default function RequireAuth({ children }) {
  const { user, status, retry } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const mustLogIn = status === "ready" && !user;

  useEffect(() => {
    if (mustLogIn) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [mustLogIn, pathname, router]);

  if (status === "error") {
    return <StatusMessage onRetry={retry}>We could not load your account.</StatusMessage>;
  }
  if (!user) return <StatusMessage>Loading your account</StatusMessage>;
  return children;
}
