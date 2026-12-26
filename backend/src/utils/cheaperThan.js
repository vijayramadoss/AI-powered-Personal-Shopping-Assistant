// "Something cheaper" must cost less than everything just shown. Returns the
// lowest price in the last list of products, or null if this is not such a request.
export function cheaperThan(message, history) {
  if (!/\b(cheaper|less expensive|lower price)\b/i.test(message)) return null;
  const last = [...history].reverse().find((m) => m.content.includes('[Products shown:'));
  const prices = [...(last?.content.matchAll(/, ₹([\d,]+)\)/g) ?? [])].map((match) =>
    Number(match[1].replaceAll(',', ''))
  );
  return prices.length ? Math.min(...prices) : null;
}
