// What the front page shows. Every list comes from real data: the catalogue,
// orders that were placed, and the customer's own saved preferences.
import { Category } from '../models/Category.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { applyPreferences } from './applyPreferences.js';
import { getPreferences } from './preferenceService.js';
import { SORTS, toSummary } from './productService.js';
import { rankProducts } from './rankingService.js';

const ROW = 5;
const TRENDING_DAYS = 14;

// Products in order of units sold. Cancelled orders do not count.
async function mostOrdered(since) {
  const match = { status: { $ne: 'cancelled' } };
  if (since) match.createdAt = { $gte: since };

  const sold = await Order.aggregate([
    { $match: match },
    { $unwind: '$items' },
    { $group: { _id: '$items.product', units: { $sum: '$items.quantity' } } },
    { $sort: { units: -1, _id: 1 } },
    { $limit: ROW * 2 }, // spare ones, in case some were deleted since
  ]);

  const products = await Product.find({ _id: { $in: sold.map((s) => s._id) } }).populate('category');
  const byId = new Map(products.map((product) => [product.id, product]));
  return sold.map((s) => byId.get(String(s._id))).filter(Boolean).slice(0, ROW).map(toSummary);
}

async function categoryCards() {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
  return Promise.all(
    categories.map(async (category) => {
      const [count, first, cheapest] = await Promise.all([
        Product.countDocuments({ category: category._id }),
        Product.findOne({ category: category._id }).sort(SORTS.featured),
        Product.findOne({ category: category._id }).sort(SORTS.price_asc),
      ]);
      return {
        name: category.name,
        slug: category.slug,
        count,
        image: first?.image ?? null,
        fromPrice: cheapest?.price ?? null,
      };
    })
  );
}

async function biggestDiscounts() {
  const products = await Product.find({ $expr: { $gt: ['$mrp', '$price'] } }).populate('category');
  return products
    .map(toSummary)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, ROW);
}

export async function getHome() {
  const since = new Date(Date.now() - TRENDING_DAYS * 24 * 60 * 60 * 1000);
  const [categories, deals, bestSellers, trending, recent] = await Promise.all([
    categoryCards(),
    biggestDiscounts(),
    mostOrdered(),
    mostOrdered(since),
    Product.find().sort(SORTS.newest).limit(ROW).populate('category'),
  ]);

  // In a new shop the two lists are often the same. Showing it twice helps nobody.
  const ids = (list) => list.map((p) => p.id).join();
  return {
    categories: categories.filter((category) => category.count > 0),
    deals,
    bestSellers,
    trending: ids(trending) === ids(bestSellers) ? [] : trending,
    recent: recent.map(toSummary),
  };
}

// Uses the same scoring as the assistant. Empty until preferences are saved.
export async function getRecommended(userId) {
  const saved = await getPreferences(userId);
  const { criteria, used, filterNames = [] } = applyPreferences({ usage: [], priorities: [] }, saved);
  if (!used.length && !filterNames.length) return [];

  const catalogue = await Product.find().populate('category');
  const fits = catalogue.filter(
    (p) =>
      p.stock > 0 &&
      (!criteria.savedCategories || criteria.savedCategories.includes(p.category.slug)) &&
      (!criteria.minPrice || p.price >= criteria.minPrice) &&
      (!criteria.maxPrice || p.price <= criteria.maxPrice)
  );
  return rankProducts(fits, catalogue, criteria)
    .slice(0, ROW)
    .map(({ product }) => toSummary(product));
}
