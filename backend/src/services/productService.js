import { describeSpecs } from '../config/specs.js';
import { Category } from '../models/Category.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { understandTypo } from './typoService.js';

// _id breaks ties, so a product never appears on two pages.
export const SORTS = {
  featured: { rating: -1, ratingCount: -1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  rating: { rating: -1, ratingCount: -1, _id: 1 },
  newest: { createdAt: -1, _id: -1 },
};

const RELATED_LIMIT = 4;
const MAX_SEARCH_WORDS = 6;

function toCategory(category) {
  return { name: category.name, slug: category.slug };
}

// Null unless the shop has set an MRP above the selling price.
function discountPercent({ price, mrp }) {
  return mrp > price ? Math.round(((mrp - price) / mrp) * 100) : null;
}

// What a product card needs.
export function toSummary(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brand: product.brand,
    category: toCategory(product.category),
    price: product.price,
    mrp: discountPercent(product) ? product.mrp : null,
    discount: discountPercent(product) || null,
    rating: product.rating,
    ratingCount: product.ratingCount,
    image: product.image,
    inStock: product.stock > 0,
    stock: product.stock,
  };
}

function toDetail(product) {
  return {
    ...toSummary(product),
    description: product.description,
    usageTags: product.usageTags,
    specs: describeSpecs(product.category.slug, product.specs),
  };
}

export async function listCategories() {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
  return categories.map(toCategory);
}

// Every word typed must match the start of a word in the name, brand, category or product type.
async function searchConditions(q) {
  const words = q.split(/\s+/).filter(Boolean).slice(0, MAX_SEARCH_WORDS);
  const categories = await Category.find();

  return words.map((word) => {
    const pattern = new RegExp(`\\b${escapeRegex(word)}`, 'i');
    const categoryIds = categories
      .filter((c) => [c.name, ...c.keywords].some((term) => pattern.test(term)))
      .map((c) => c._id);

    return {
      $or: [
        { name: pattern },
        { brand: pattern },
        { 'specs.style': pattern }, // "earbuds"
        { 'specs.kind': pattern }, // "charger", "mouse"
        { category: { $in: categoryIds } },
      ],
    };
  });
}

// Units ordered of each product. Cancelled orders do not count.
export async function unitsSold() {
  const sold = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.product', units: { $sum: '$items.quantity' } } },
  ]);
  return new Map(sold.map((s) => [String(s._id), s.units]));
}

const newest = (a, b) => b.createdAt - a.createdAt;
const best = (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount;

async function comparator(sort) {
  if (sort === 'price_asc') return (a, b) => a.price - b.price;
  if (sort === 'price_desc') return (a, b) => b.price - a.price;
  if (sort === 'newest') return newest;
  if (sort !== 'popular') return best;
  const sold = await unitsSold();
  return (a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0) || best(a, b) || newest(a, b);
}

// One test for each filter, so that each can be left out when counting its own choices.
function filterTests({ category, minPrice, maxPrice, brand, minRating, inStock }) {
  return {
    category: (p) => !category || p.category.slug === category,
    brand: (p) => !brand?.length || brand.includes(p.brand),
    price: (p) =>
      (minPrice === undefined || p.price >= minPrice) &&
      (maxPrice === undefined || p.price <= maxPrice),
    rating: (p) => !minRating || (p.ratingCount > 0 && p.rating >= minRating),
    stock: (p) => !inStock || p.stock > 0,
  };
}

// How many products each category and brand would show, given the other filters.
async function countChoices(products, tests) {
  const passing = (skip) =>
    products.filter((p) => Object.entries(tests).every(([name, test]) => name === skip || test(p)));

  const tally = (list, key) =>
    list.reduce((map, p) => map.set(key(p), (map.get(key(p)) ?? 0) + 1), new Map());

  const inCategory = tally(passing('category'), (p) => p.category.slug);
  // A brand that is ticked stays listed, so it can be unticked.
  const inBrand = tally(passing('brand'), (p) => p.brand);
  const brands = [...new Set(products.filter(tests.category).map((p) => p.brand))]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ name, count: inBrand.get(name) ?? 0 }));

  return {
    categories: (await listCategories()).map((c) => ({ ...c, count: inCategory.get(c.slug) ?? 0 })),
    brands,
    hasRatings: products.some((p) => tests.category(p) && p.ratingCount > 0),
  };
}

// The catalogue is small, so it is filtered and sorted here in one place.
async function runSearch(filters, ids) {
  const { q, sort, page, limit } = filters;
  const conditions = q ? await searchConditions(q) : [];
  if (ids) conditions.push({ _id: { $in: ids } });

  const found = await Product.find(conditions.length ? { $and: conditions } : {})
    .sort({ _id: 1 })
    .populate('category');

  const tests = filterTests(filters);
  const matching = found.filter((p) => Object.values(tests).every((test) => test(p)));
  matching.sort(await comparator(sort));

  return {
    products: matching.slice((page - 1) * limit, page * limit).map(toSummary),
    total: matching.length,
    page,
    pages: Math.ceil(matching.length / limit),
    facets: await countChoices(found, tests),
  };
}

// If nothing matches as typed, the AI model reads the words: first as a spelling
// to correct, then as the products meant. The answer says which happened.
export async function listProducts(filters) {
  const exact = await runSearch(filters);
  if (exact.total || !filters.q) return exact;

  // The words may be fine and the filters the reason nothing is shown.
  const conditions = await searchConditions(filters.q);
  if (conditions.length && (await Product.exists({ $and: conditions }))) return exact;

  const products = await Product.find().populate('category');
  const { correctedQuery: corrected, ids: slugs } = await understandTypo(filters.q, products);
  if (corrected && corrected.toLowerCase() !== filters.q.toLowerCase()) {
    const result = await runSearch({ ...filters, q: corrected });
    if (result.total) return { ...result, correctedQuery: corrected };
  }

  const ids = products.filter((p) => slugs.includes(p.slug)).map((p) => p._id);
  if (ids.length) {
    const result = await runSearch({ ...filters, q: undefined }, ids);
    if (result.total) return { ...result, nearest: true };
  }
  return exact;
}

export async function getProductBySlug(slug) {
  const product = await Product.findOne({ slug: slug.toLowerCase() }).populate('category');
  if (!product) throw new AppError(404, 'Product not found');

  const related = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
  })
    .sort(SORTS.featured)
    .limit(RELATED_LIMIT)
    .populate('category');

  return { product: toDetail(product), related: related.map(toSummary) };
}
