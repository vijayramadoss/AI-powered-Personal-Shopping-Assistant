// The words the store uses: names, brands, categories and product types.
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { correctSpelling } from '../utils/correctSpelling.js';
import { closestNames } from '../utils/matchName.js';

async function storeWords() {
  const [products, categories, styles, kinds] = await Promise.all([
    Product.find({}, 'name brand'),
    Category.find(),
    Product.distinct('specs.style'),
    Product.distinct('specs.kind'),
  ]);
  return [
    ...products.flatMap((p) => [p.name, p.brand]),
    ...categories.flatMap((c) => [c.name, ...c.keywords]),
    ...styles,
    ...kinds,
  ];
}

export async function correctQuery(text) {
  return correctSpelling(text, await storeWords());
}

// Ids of the products whose names are nearest, for when nothing else matched.
export async function nearestProductIds(text, limit = 6) {
  const products = await Product.find({}, 'name');
  return closestNames(text, products, limit).map((product) => product._id);
}
