"use client";

import { useAssistant } from "@/context/AssistantContext";

// On wide screens the page moves over, so products stay visible beside the chat.
export default function PageShell({ children }) {
  const { open } = useAssistant();
  return <div className={`flex flex-1 flex-col ${open ? "xl:pr-96" : ""}`}>{children}</div>;
}
