"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAssistant } from "@/context/AssistantContext";
import { useAuth } from "@/context/AuthContext";
import Chat from "./Chat";

export default function AssistantPanel() {
  const { open, setOpen } = useAssistant();
  const { user, status } = useAuth();
  const pathname = usePathname();
  const [opened, setOpened] = useState(false);

  // Load nothing until the first time it is opened, then keep it, so closing
  // the panel does not lose a half-typed message.
  if (open && !opened) setOpened(true);
  if (!opened) return null;

  // On a phone the panel covers the page, so close it to show the chosen page.
  function closeOnPhone() {
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  }

  return (
    <aside
      aria-label="Shopping assistant"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
      className={`fixed inset-y-0 right-0 z-20 w-full flex-col border-l border-line bg-white text-sm sm:w-96 ${
        open ? "flex" : "hidden"
      }`}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-base font-semibold">Shopping assistant</h2>
        <button type="button" onClick={() => setOpen(false)} className="cursor-pointer hover:text-accent">
          Close
        </button>
      </div>

      {status === "loading" && <p className="p-4 text-muted">Loading…</p>}
      {status !== "loading" && !user && (
        <p className="p-4">
          <Link
            href={`/login?next=${encodeURIComponent(pathname)}`}
            onClick={closeOnPhone}
            className="font-medium text-accent underline"
          >
            Log in
          </Link>{" "}
          to chat with the assistant.
        </p>
      )}
      {/* The key gives each account its own chat. */}
      {user && <Chat key={user.id} open={open} onOpenProduct={closeOnPhone} />}
    </aside>
  );
}
