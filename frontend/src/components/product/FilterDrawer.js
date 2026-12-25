"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// On phones and tablets the filters open over the page. Choices apply as they
// are tapped, and the button at the bottom returns to the list.
export default function FilterDrawer({ count, total, clearHref, children }) {
  const [open, setOpen] = useState(false);

  // The page behind must not scroll while the filters are open.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className="cursor-pointer py-3 text-sm font-semibold"
      >
        Filters{count > 0 && ` (${count})`}
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-0 z-30 flex flex-col bg-white">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-semibold">Filters</p>
            <button type="button" onClick={() => setOpen(false)} className="cursor-pointer text-sm">
              Close ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">{children}</div>
          <div className="grid grid-cols-[1fr_2fr] gap-2.5 border-t border-line p-2.5 text-sm font-medium">
            <Link href={clearHref} scroll={false} className="rounded-md border border-accent py-2.5 text-center text-accent">
              Clear all
            </Link>
            <button type="button" onClick={() => setOpen(false)} className="cursor-pointer rounded-md bg-accent text-white">
              Show {total} {total === 1 ? "product" : "products"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
