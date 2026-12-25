import { z } from 'zod';
import { describeSpecs } from '../config/specs.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const MAX_RESULTS = 10;
const MAX_ALTERNATIVES = 3;

export const USAGE_TAGS = [
  'study', 'office', 'programming', 'gaming', 'battery', 'travel',
  'creative', 'budget', 'camera', 'music', 'fitness',
];

// What the model is allowed to ask for.
export function searchToolDefinition(categories) {
  return {
    type: 'function',
    function: {
      name: 'search_products',
      description: 'Search the store catalogue. Returns products that are in stock.',
      parameters: {
        type: 'object',
        properties: {
          category: { type: 'string', enum: categories.map((c) => c.slug) },
          minPrice: { type: 'integer', description: 'Lowest price in rupees' },
          maxPrice: { type: 'integer', description: 'Budget: highest price in rupees' },
          brand: { type: 'string', description: 'Only if the customer asked for a brand' },
          usage: {
            type: 'array',
            items: { type: 'string', enum: USAGE_TAGS },
            description: 'What the customer will use it for, or cares most about',
          },
        },
      },
    },
  };
}

// The model's arguments are untrusted input. A bad value is dropped, not used.
const price = z.coerce.number().int().positive().max(10_000_000).optional().catch(undefined);
const argumentsSchema = z.object({
  category: z.string().optional().catch(undefined),
  minPrice: price,
  maxPrice: price,
  brand: z.string().trim().min(1).max(40).optional().catch(undefined),
  usage: z.array(z.string()).optional().catch(undefined),
});

export function readSearchArguments(json, categories) {
  let raw;
  try {
    raw = JSON.parse(json || '{}');
  } catch {
    raw = {};
  }
  const args = argumentsSchema.catch({}).parse(raw);

  if (!categories.some((c) => c.slug === args.category)) delete args.category;
  if (args.minPrice && args.maxPrice && args.minPrice > args.maxPrice) delete args.minPrice;
  args.usage = [...new Set(args.usage?.filter((tag) => USAGE_TAGS.includes(tag)))];
  return args;
}

// Only the facts the model may talk about.
function toFacts(product) {
  const specs = describeSpecs(product.category.slug, product.specs);
  return {
    id: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.category.name,
    priceRupees: product.price,
    rating: product.rating,
    ratingCount: product.ratingCount,
    goodFor: product.usageTags,
    description: product.description,
    specs: Object.fromEntries(specs.map((spec) => [spec.label, spec.display])),
  };
}

function find(filter, sort, limit) {
  return Product.find(filter).sort(sort).limit(limit).populate('category');
}

// Runs the search in the database. The model never sees or writes a query.
export async function searchProducts(args) {
  const filter = { stock: { $gt: 0 } };

  if (args.category) {
    const category = await Category.findOne({ slug: args.category });
    filter.category = category?._id ?? null;
  }
  if (args.brand) filter.brand = new RegExp(`^${escapeRegex(args.brand)}$`, 'i');

  const price = {};
  if (args.minPrice) price.$gte = args.minPrice;
  if (args.maxPrice) price.$lte = args.maxPrice;
  const hasPrice = Object.keys(price).length > 0;

  const matches = await find(
    hasPrice ? { ...filter, price } : filter,
    { rating: -1, ratingCount: -1, _id: 1 },
    MAX_RESULTS
  );
  if (matches.length) return { nothingMatched: false, results: matches.map(toFacts) };

  // Offer the nearest things instead of a dead end: drop the price, then the brand.
  const nearest = args.minPrice && !args.maxPrice ? -1 : 1;
  let alternatives = await find(filter, { price: nearest, _id: 1 }, MAX_ALTERNATIVES);
  if (!alternatives.length && args.brand) {
    delete filter.brand;
    alternatives = await find(
      hasPrice ? { ...filter, price } : filter,
      { rating: -1, _id: 1 },
      MAX_ALTERNATIVES
    );
  }
  return { nothingMatched: true, alternatives: alternatives.map(toFacts) };
}
