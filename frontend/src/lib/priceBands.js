import { formatPrice } from "./format";

// Where each category splits into low, middle and high.
const LIMITS = {
  laptops: [50000, 80000],
  smartphones: [20000, 50000],
  headphones: [3000, 10000],
  smartwatches: [10000, 25000],
  accessories: [1000, 3000],
};

export function priceBands(category) {
  const [low, high] = LIMITS[category] ?? [10000, 50000];
  return [
    { label: `Under ${formatPrice(low)}`, minPrice: "", maxPrice: String(low - 1) },
    { label: `${formatPrice(low)} to ${formatPrice(high)}`, minPrice: String(low), maxPrice: String(high) },
    { label: `Above ${formatPrice(high)}`, minPrice: String(high + 1), maxPrice: "" },
  ];
}
