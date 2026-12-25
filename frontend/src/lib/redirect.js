// "next" comes from the address bar, so only paths on this site are accepted.
// Without this check, /login?next=https://bad.example could send people away.
export function safeNextPath(next, fallback = "/account") {
  if (!next) return fallback;
  const base = "http://localhost";
  try {
    const url = new URL(next, base);
    return url.origin === base && next.startsWith("/") ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
