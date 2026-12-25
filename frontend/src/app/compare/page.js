import { Suspense } from "react";
import CompareView from "@/components/compare/CompareView";
import StatusMessage from "@/components/ui/StatusMessage";

export const metadata = { title: "Compare products" };

export default function ComparePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Compare products</h1>
      <Suspense fallback={<StatusMessage>Loading…</StatusMessage>}>
        <CompareView />
      </Suspense>
    </div>
  );
}
