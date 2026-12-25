export const FILTER_KEYS = [
  "q",
  "category",
  "brand",
  "minPrice",
  "maxPrice",
  "minRating",
  "inStock",
  "sort",
  "page",
];

// Keeps only the filters we know, one value each, without empty ones.
export function readFilters(searchParams) {
  return Object.fromEntries(
    FILTER_KEYS.map((key) => [key, [searchParams[key]].flat()[0]]).filter(([, value]) => value),
  );
}

export function productsHref(filters) {
  const query = new URLSearchParams(filters).toString();
  return query ? `/products?${query}` : "/products";
}

// The address after changing some filters. An empty value removes that filter,
// and the list starts again from the first page.
export function withFilters(filters, changes) {
  const next = { ...filters, page: "", ...changes };
  return productsHref(Object.fromEntries(Object.entries(next).filter(([, value]) => value)));
}
