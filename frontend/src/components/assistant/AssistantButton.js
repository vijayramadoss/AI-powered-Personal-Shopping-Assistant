"use client";

import { useAssistant } from "@/context/AssistantContext";

export default function AssistantButton() {
  const { open, setOpen } = useAssistant();

  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      aria-expanded={open}
      className="shrink-0 cursor-pointer py-2.5 font-medium text-accent hover:underline"
    >
      Ask<span className="hidden sm:inline"> the assistant</span>
    </button>
  );
}
