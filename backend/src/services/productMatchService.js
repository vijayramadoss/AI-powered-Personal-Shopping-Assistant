// Turns whatever the customer (or the model) called a product into a real one.
// An exact id or name is used as it is. Anything else is read by the AI model.
import { Product } from '../models/Product.js';
import { similarProducts } from './knowledgeService.js';
import { understandTypo } from './typoService.js';

const MAX_SUGGESTIONS = 3;

// Returns { product, corrected } for a clear match, otherwise { suggestions }.
// "within" says which products are in the cart. "byMeaning: false" does not go
// on to look for products with a similar description.
export async function resolveProduct(reference, { within = [], byMeaning = true } = {}) {
  const typed = reference?.trim();
  if (!typed) return { suggestions: [] };

  const products = await Product.find().populate('category');
  const lower = typed.toLowerCase();
  const exact = products.find((p) => p.slug === lower || p.name.toLowerCase() === lower);
  if (exact) return { product: exact, corrected: false };

  const bySlug = (slugs) => slugs.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);
  const { ids, sure } = await understandTypo(typed, products, { inCart: within });
  if (sure) return { product: bySlug(ids)[0], corrected: true };
  if (ids.length || !byMeaning) return { suggestions: bySlug(ids).slice(0, MAX_SUGGESTIONS) };

  // Never acted on: the customer chooses.
  const slugs = await similarProducts(typed, products.map((p) => p.slug), MAX_SUGGESTIONS);
  return { suggestions: bySlug(slugs) };
}
