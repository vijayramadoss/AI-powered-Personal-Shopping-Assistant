export const FILTER_KEYS = ["q", "category", "minPrice", "maxPrice", "sort", "page"];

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
