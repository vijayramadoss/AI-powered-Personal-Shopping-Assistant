"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function AccountDetails() {
  const { user } = useAuth();
  const rows = [
    ["Username", user.name],
    ["Email", user.email],
    ["Account type", user.role === "admin" ? "Administrator" : "Customer"],
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Your account</h1>
      <dl className="mt-6 divide-y divide-line border-y border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-0">
            <dt className="w-40 shrink-0 text-sm text-muted">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap gap-6 text-sm font-medium text-accent">
        <Link href="/orders">See your orders</Link>
        <Link href="/preferences">Shopping preferences</Link>
        {user.role === "admin" && <Link href="/admin">Store admin</Link>}
      </div>
    </div>
  );
}
