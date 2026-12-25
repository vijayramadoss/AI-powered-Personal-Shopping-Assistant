import { describeSpecs } from '../config/specs.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { correctQuery, nearestProductIds } from './spellingService.js';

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

async function runSearch({ q, category, minPrice, maxPrice, sort, page, limit }, ids) {
  const conditions = q ? await searchConditions(q) : [];
  if (ids) conditions.push({ _id: { $in: ids } });

  if (category) {
    const found = await Category.findOne({ slug: category });
    // An unknown category matches nothing rather than everything.
    conditions.push({ category: found?._id ?? null });
  }
  if (minPrice !== undefined) conditions.push({ price: { $gte: minPrice } });
  if (maxPrice !== undefined) conditions.push({ price: { $lte: maxPrice } });

  const filter = conditions.length ? { $and: conditions } : {};

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('category'),
    Product.countDocuments(filter),
  ]);

  return { products: products.map(toSummary), total, page, pages: Math.ceil(total / limit) };
}

// If nothing matches as typed, the spelling is corrected. Failing that, the
// nearest names are shown. The answer says which happened.
export async function listProducts(filters) {
  const exact = await runSearch(filters);
  if (exact.total || !filters.q) return exact;

  const corrected = await correctQuery(filters.q);
  if (corrected.toLowerCase() !== filters.q.toLowerCase()) {
    const result = await runSearch({ ...filters, q: corrected });
    if (result.total) return { ...result, correctedQuery: corrected };
  }

  const ids = await nearestProductIds(filters.q);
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
