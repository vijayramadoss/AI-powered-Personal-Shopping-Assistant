"use client";

import StatusMessage from "@/components/ui/StatusMessage";
import { useAuth } from "@/context/AuthContext";

// Only hides the pages. The real protection is requireRole in the backend.
export default function RequireAdmin({ children }) {
  const { user } = useAuth();
  if (user.role !== "admin") {
    return <StatusMessage>This page is only for store staff.</StatusMessage>;
  }
  return children;
}
