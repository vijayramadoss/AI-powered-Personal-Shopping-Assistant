"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const itemStyle = "block w-full px-4 py-2 text-left text-sm hover:bg-surface";

// "Log in" for visitors. For customers, their name with a small menu under it.
export default function AccountMenu({ icon, onError }) {
  const { user, status, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  // A click anywhere else, or Escape, closes the menu.
  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (event.key === "Escape" || (event.type === "click" && !box.current.contains(event.target))) {
        setOpen(false);
      }
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (status === "loading") return <span className="w-16" />;

  if (!user) {
    return (
      <Link href="/login" className="flex items-center gap-2 rounded-sm py-2 text-sm hover:text-accent">
        {icon}
        <span>Log in</span>
      </Link>
    );
  }

  async function handleLogout() {
    setOpen(false);
    onError(false);
    try {
      await logout();
    } catch {
      onError(true);
    }
  }

  const links = [
    ["/account", "My account"],
    ["/orders", "My orders"],
    ["/preferences", "Shopping preferences"],
    ...(user.role === "admin" ? [["/admin", "Store admin"]] : []),
  ];

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Account menu for ${user.name}`}
        className="flex cursor-pointer items-center gap-2 rounded-sm py-2 text-sm hover:text-accent"
      >
        {icon}
        <span className="hidden max-w-28 truncate md:inline">{user.name}</span>
        <span aria-hidden="true" className="text-xs text-muted">▾</span>
      </button>
      {open && (
        <ul className="absolute right-0 z-10 mt-1 w-52 rounded-md border border-line bg-white py-1 shadow-md">
          {links.map(([href, label]) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} className={itemStyle}>
                {label}
              </Link>
            </li>
          ))}
          <li className="border-t border-line">
            <button type="button" onClick={handleLogout} className={`${itemStyle} cursor-pointer`}>
              Log out
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
