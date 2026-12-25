"use client";

import StatusMessage from "@/components/ui/StatusMessage";

export default function ErrorPage({ retry }) {
  return (
    <StatusMessage onRetry={retry}>
      We could not load this page. The store may be unavailable for a moment.
    </StatusMessage>
  );
}
