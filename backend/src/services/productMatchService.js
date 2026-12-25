// Turns whatever the customer (or the model) called a product into a real one.
// 1. its id or exact name  2. a close spelling
// 3. otherwise suggest: names that are nearest, or products with a similar meaning
import { Product } from '../models/Product.js';
import { closestNames, matchByName, productMentioned } from '../utils/matchName.js';
import { similarProducts } from './knowledgeService.js';

const MAX_SUGGESTIONS = 3;

async function loadProducts() {
  const products = await Product.find().populate('category');
  for (const product of products) {
    const { name, slug, keywords } = product.category;
    // "watch" for "Smartwatches", and so on.
    const all = [name, slug, ...keywords];
    product.categoryWords = [...all, ...all.map((word) => word.replace(/(es|s)$/i, ''))];
  }
  return products;
}

// Returns { product, corrected } for a clear match, otherwise { suggestions }.
// "within" limits a first try to some products, such as those in the cart.
// "byMeaning: false" only offers products whose names are alike.
export async function resolveProduct(reference, { within, byMeaning = true } = {}) {
  const typed = reference?.trim();
  if (!typed) return { suggestions: [] };

  const products = await loadProducts();
  const lower = typed.toLowerCase();
  const exact = products.find((p) => p.slug === lower || p.name.toLowerCase() === lower);
  if (exact) return { product: exact, corrected: false };

  if (within) {
    const inside = matchByName(
      typed,
      products.filter((p) => within.includes(p.id)),
      { allowGeneric: true }
    );
    if (inside.length === 1) return { product: inside[0], corrected: true };
  }

  const matches = matchByName(typed, products);
  if (matches.length === 1) return { product: matches[0], corrected: true };
  if (matches.length > 1) return { suggestions: matches.slice(0, MAX_SUGGESTIONS) };

  // Neither of these is ever acted on: the customer chooses.
  const near = closestNames(typed, products, MAX_SUGGESTIONS);
  if (near.length || !byMeaning) return { suggestions: near };

  const slugs = await similarProducts(typed, products.map((p) => p.slug), MAX_SUGGESTIONS);
  return { suggestions: slugs.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean) };
}

// The product name in a chat message, if it seems to hold one.
export async function findMention(message) {
  return productMentioned(message, await loadProducts());
}
