const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatPrice = (value) => rupees.format(value);

const day = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export const formatDate = (value) => day.format(new Date(value));

// Accepts "60,000". Anything that is not a number is returned as typed, so the
// backend can point it out.
export function toNumber(text) {
  const clean = String(text).replace(/[,\s₹]/g, "");
  if (!clean) return null;
  return Number.isFinite(Number(clean)) ? Number(clean) : clean;
}

// "placed" becomes "Placed".
export const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// "Warranty claims" becomes "warranty-claims", for links within a page.
export const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
