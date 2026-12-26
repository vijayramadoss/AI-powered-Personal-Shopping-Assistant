import { z } from 'zod';
import { PRIORITIES } from '../config/ranking.js';
import { describeSpecs } from '../config/specs.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { needScores } from '../services/matchService.js';
import { rankProducts } from '../services/rankingService.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { productKind } from '../utils/productKind.js';

const MAX_RESULTS = 3;
const MAX_ALTERNATIVES = 3;
const SHORTLIST = 8; // how many the model may re-rank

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
          brand: { type: 'string', description: 'Only if the customer asked for a brand. Spell it correctly.' },
          need: {
            type: 'string',
            description:
              'What they need it for or want it to do, in their words, such as "editing videos" or "wearing while swimming". Leave out if they only gave a kind of product, a price or a brand.',
          },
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
  need: z.string().trim().min(3).max(200).optional().catch(undefined),
  usage: z.array(z.string()).optional().catch(undefined),
  priorities: z.array(z.string()).optional().catch(undefined),
  type: z.enum(TYPES).optional().catch(undefined),
  minRamGb: price,
  minStorageGb: price,
  ignoreSaved: z.boolean().optional().catch(undefined),
});

// Words that make a message a follow-up to the search before it.
const FOLLOW_UP = /\b(cheaper|costlier|another|other|similar|else|instead|more)\b/i;

// "earlier" holds the customer's previous messages, oldest first.
export function readSearchArguments(json, categories, message = '', earlier = []) {
  let raw;
  try {
    raw = JSON.parse(json || '{}');
  } catch {
    raw = {};
  }
  const args = argumentsSchema.catch({}).parse(raw);

  // What the customer wrote decides the kind of product, whatever the model sent.
  let kind = productKind(message);
  if (!kind && !args.category && FOLLOW_UP.test(message)) {
    kind = earlier.map(productKind).filter(Boolean).at(-1);
  }
  if (kind) {
    if (args.category !== kind.category) delete args.type;
    args.category = kind.category;
    if (kind.type) args.type = kind.type;
  }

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
    description: product.description,
    specs: Object.fromEntries(specs.map((spec) => [spec.label, spec.display])),
    // Left out when there was nothing to match against except the rating.
    ...(factors?.length > 1 && { matchScore: score, scoreParts: factors }),
  };
}

function find(filter) {
  return Product.find(filter).populate('category');
}

const rupees = (value) => `₹${value.toLocaleString('en-IN')}`;

// Is the product listed as good for what the customer asked? "budget" is about price.
function usageTest(uses = []) {
  const wanted = uses.filter((tag) => tag !== 'budget');
  return (all) => (product) =>
    !wanted.length ||
    (all
      ? wanted.every((tag) => product.usageTags.includes(tag))
      : wanted.some((tag) => product.usageTags.includes(tag)));
}

// Those good for every use asked for; failing that, for at least one.
function goodFor(products, uses) {
  const test = usageTest(uses);
  const every = products.filter(test(true));
  return every.length ? every : products.filter(test(false));
}

// How an alternative falls short of what was asked, in plain words.
function differences(product, { minPrice, maxPrice, brand, minRamGb, minStorageGb, mustUsage = [] }) {
  const list = [];
  if (maxPrice && product.price > maxPrice) list.push(`${rupees(product.price - maxPrice)} over your budget`);
  if (minPrice && product.price < minPrice) list.push(`below ${rupees(minPrice)}`);
  if (brand && product.brand.toLowerCase() !== brand.toLowerCase()) list.push(`not ${brand}`);
  if (minRamGb && !(product.specs?.ramGb >= minRamGb)) list.push(`less than ${minRamGb} GB memory`);
  if (minStorageGb && !(product.specs?.storageGb >= minStorageGb)) {
    list.push(`less than ${minStorageGb} GB storage`);
  }
  if (!goodFor([product], mustUsage).length) {
    list.push(`not listed as good for ${mustUsage.filter((tag) => tag !== 'budget').join(' or ')}`);
  }
  const text = list.join(', ');
  return text && `${text[0].toUpperCase()}${text.slice(1)}.`;
}

// With a need to meet, a longer list goes to the model, which picks those that
// really do the job and puts them in order. Price, stock and the other things
// the customer insisted on are already settled here.
async function shortlist(args, base, must, budget) {
  let candidates = await find({ ...base, ...must, ...budget });
  const nothingMatched = !candidates.length;
  if (nothingMatched) candidates = await find({ ...base, ...must });
  if (!candidates.length) candidates = await find(base);
  if (!candidates.length) return null;

  const catalogue = await find(base.category ? { category: base.category } : {});
  const similarity = await needScores(args.need, catalogue);
  if (!similarity) return null;

  const ranked = rankProducts(candidates, catalogue, { ...args, similarity });
  return {
    need: args.need,
    nothingMatched,
    shortlist: ranked.slice(0, SHORTLIST).map((item) => ({
      ...toFacts(item),
      ...(nothingMatched && { differs: differences(item.product, { ...args, mustUsage: [] }) }),
    })),
  };
}

// Runs the search in the database, then ranks what it found. The model never
// sees or writes a query. Only products that fit are returned: one or two is a
// fine answer.
export async function searchProducts(args) {
  const base = { stock: { $gt: 0 } };

  if (args.category) {
    const category = await Category.findOne({ slug: args.category });
    base.category = category?._id ?? null;
  } else if (args.savedCategories) {
    const saved = await Category.find({ slug: { $in: args.savedCategories } });
    base.category = { $in: saved.map((c) => c._id) };
  } else if (!args.type && !args.brand) {
    // Accessories are shown only when someone asks for them.
    const accessories = await Category.findOne({ slug: 'accessories' });
    if (accessories) base.category = { $ne: accessories._id };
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

  if (args.need) {
    const found = await shortlist(args, base, must, budget);
    if (found) return found;
  }

  // Without a need, or if matching by meaning is unavailable, the rules decide.
  const matches = goodFor(await find({ ...base, ...must, ...budget }), args.mustUsage);
  if (matches.length) {
    // Compare with the whole category, including what was filtered out.
    const catalogue = await find(base.category ? { category: base.category } : {});
    const ranked = rankProducts(matches, catalogue, args);
    return { nothingMatched: false, results: ranked.slice(0, MAX_RESULTS).map(toFacts) };
  }

  // Offer other products of the same kind instead of a dead end. Ones that suit
  // the use come first, even if they cost more.
  const wantsUse = args.mustUsage?.some((tag) => tag !== 'budget');
  let alternatives = wantsUse ? await find({ ...base, ...must }) : [];
  alternatives = alternatives.filter((p) => goodFor([p], args.mustUsage).length);
  if (!alternatives.length) alternatives = await find({ ...base, ...must, ...budget });
  if (!alternatives.length) alternatives = await find({ ...base, ...must });
  if (!alternatives.length) alternatives = await find({ ...base, ...budget });
  if (!alternatives.length) alternatives = await find(base);

  // Nearest to the price asked for comes first.
  const direction = args.minPrice && !args.maxPrice ? -1 : 1;
  alternatives.sort((a, b) => direction * (a.price - b.price));
  return {
    nothingMatched: true,
    alternatives: alternatives.slice(0, MAX_ALTERNATIVES).map((product) => ({
      ...toFacts({ product }),
      differs: differences(product, args),
    })),
  };
}
