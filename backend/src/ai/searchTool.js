import { z } from 'zod';
import { PRIORITIES } from '../config/ranking.js';
import { describeSpecs } from '../config/specs.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { rankProducts } from '../services/rankingService.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const MAX_RESULTS = 3;
const MAX_ALTERNATIVES = 3;

export const USAGE_TAGS = [
  'study', 'office', 'programming', 'gaming', 'battery', 'travel',
  'creative', 'budget', 'camera', 'music', 'fitness',
];

// Headphone styles and accessory kinds, matched against specs.style and specs.kind.
const TYPES = [
  'over-ear', 'on-ear', 'earbuds', 'neckband',
  'keyboard', 'mouse', 'charger', 'power bank', 'hub', 'sleeve', 'storage',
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
          productName: {
            type: 'string',
            description:
              'A particular product the customer named, exactly as they typed it, even if misspelled or unknown. Leave out when they describe what they want.',
          },
          category: { type: 'string', enum: categories.map((c) => c.slug) },
          minPrice: { type: 'integer', description: 'Lowest price in rupees' },
          maxPrice: { type: 'integer', description: 'Budget: highest price in rupees' },
          brand: { type: 'string', description: 'Only if the customer asked for a brand' },
          usage: {
            type: 'array',
            items: { type: 'string', enum: USAGE_TAGS },
            description: 'What the customer will use it for',
          },
          priorities: {
            type: 'array',
            items: { type: 'string', enum: Object.keys(PRIORITIES) },
            description: 'Only the qualities the customer said matter to them',
          },
          type: {
            type: 'string',
            enum: TYPES,
            description: 'Style of headphones or kind of accessory, only if asked for',
          },
          minRamGb: { type: 'integer', description: 'Only if they need at least this much memory' },
          minStorageGb: { type: 'integer', description: 'Only if they need at least this much storage' },
          ignoreSaved: {
            type: 'boolean',
            description: 'True only if they say to ignore their saved preferences, or any budget or brand is fine',
          },
        },
      },
    },
  };
}

// The model's arguments are untrusted input. A bad value is dropped, not used.
const price = z.coerce.number().int().positive().max(10_000_000).optional().catch(undefined);
const argumentsSchema = z.object({
  productName: z.string().trim().min(2).max(80).optional().catch(undefined),
  category: z.string().optional().catch(undefined),
  minPrice: price,
  maxPrice: price,
  brand: z.string().trim().min(1).max(40).optional().catch(undefined),
  usage: z.array(z.string()).optional().catch(undefined),
  priorities: z.array(z.string()).optional().catch(undefined),
  type: z.enum(TYPES).optional().catch(undefined),
  minRamGb: price,
  minStorageGb: price,
  ignoreSaved: z.boolean().optional().catch(undefined),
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
  args.priorities = [
    ...new Set(args.priorities?.filter((name) => Object.hasOwn(PRIORITIES, name))),
  ];
  // Only laptops and phones have these, so elsewhere they would match nothing.
  if (!['laptops', 'smartphones'].includes(args.category)) {
    delete args.minRamGb;
    delete args.minStorageGb;
  }
  return args;
}

// Only the facts the model may talk about.
function toFacts({ product, score, factors }) {
  const specs = describeSpecs(product.category.slug, product.specs);
  return {
    id: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.category.name,
    priceRupees: product.price,
    ...(product.ratingCount
      ? { rating: product.rating, ratingCount: product.ratingCount }
      : { rating: 'No ratings yet' }),
    goodFor: product.usageTags,
    description: product.description,
    specs: Object.fromEntries(specs.map((spec) => [spec.label, spec.display])),
    // Left out when there was nothing to match against except the rating.
    ...(factors?.length > 1 && { matchScore: score, scoreParts: factors }),
  };
}

function find(filter) {
  return Product.find(filter).populate('category');
}

// Runs the search in the database, then ranks what it found. The model never
// sees or writes a query, and does not choose the order.
export async function searchProducts(args) {
  const base = { stock: { $gt: 0 } };

  if (args.category) {
    const category = await Category.findOne({ slug: args.category });
    base.category = category?._id ?? null;
  } else if (args.savedCategories) {
    const saved = await Category.find({ slug: { $in: args.savedCategories } });
    base.category = { $in: saved.map((c) => c._id) };
  }
  if (args.type) {
    const pattern = new RegExp(args.type, 'i');
    base.$or = [{ 'specs.kind': pattern }, { 'specs.style': pattern }];
  }

  // Things the customer insists on.
  const must = {};
  if (args.brand) must.brand = new RegExp(`^${escapeRegex(args.brand)}$`, 'i');
  if (args.minRamGb) must['specs.ramGb'] = { $gte: args.minRamGb };
  if (args.minStorageGb) must['specs.storageGb'] = { $gte: args.minStorageGb };

  const price = {};
  if (args.minPrice) price.$gte = args.minPrice;
  if (args.maxPrice) price.$lte = args.maxPrice;
  const budget = Object.keys(price).length ? { price } : {};

  const matches = await find({ ...base, ...must, ...budget });
  if (matches.length) {
    // Compare with the whole category, including what was filtered out.
    const catalogue = await find(base.category ? { category: base.category } : {});
    const ranked = rankProducts(matches, catalogue, args);
    return { nothingMatched: false, results: ranked.slice(0, MAX_RESULTS).map(toFacts) };
  }

  // Offer the nearest things instead of a dead end: first drop the price,
  // then the other requirements.
  let alternatives = await find({ ...base, ...must });
  if (!alternatives.length) alternatives = await find({ ...base, ...budget });
  if (!alternatives.length) alternatives = await find(base);

  const direction = args.minPrice && !args.maxPrice ? -1 : 1;
  alternatives.sort((a, b) => direction * (a.price - b.price));
  return {
    nothingMatched: true,
    alternatives: alternatives.slice(0, MAX_ALTERNATIVES).map((product) => toFacts({ product })),
  };
}
