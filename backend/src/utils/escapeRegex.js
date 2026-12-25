// Treats everything the customer types as plain text inside a regular
// expression. Without this, "(" would crash the search and crafted input could
// make the database work very hard.
export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
