"use client";

import { createContext, useContext, useState } from "react";

const AssistantContext = createContext(null);

// Only remembers whether the chat panel is open. The chat lives in the panel.
export function AssistantProvider({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <AssistantContext.Provider value={{ open, setOpen }}>{children}</AssistantContext.Provider>
  );
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) throw new Error("useAssistant must be used inside AssistantProvider");
  return context;
}
