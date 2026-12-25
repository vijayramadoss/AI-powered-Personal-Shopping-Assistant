import { USAGE_TAGS } from '../ai/searchTool.js';
import { PRIORITIES } from '../config/ranking.js';
import { Category } from '../models/Category.js';
import { Preference } from '../models/Preference.js';
import { Product } from '../models/Product.js';

const EMPTY = {
  brands: [],
  categories: [],
  priorities: [],
  interests: [],
  budgetMin: null,
  budgetMax: null,
};

export async function getPreferences(userId) {
  const saved = await Preference.findOne({ user: userId }).lean();
  if (!saved) return EMPTY;
  return Object.fromEntries(Object.keys(EMPTY).map((key) => [key, saved[key] ?? EMPTY[key]]));
}

// What there is to choose from.
export async function getOptions() {
  const [brands, categories] = await Promise.all([
    Product.distinct('brand'),
    Category.find().sort({ sortOrder: 1 }),
  ]);
  return {
    brands: brands.sort(),
    categories: categories.map(({ name, slug }) => ({ value: slug, label: name })),
    priorities: Object.entries(PRIORITIES).map(([value, { label }]) => ({ value, label })),
    interests: USAGE_TAGS.map((value) => ({ value, label: value })),
  };
}

export async function savePreferences(userId, preferences) {
  const { brands, categories } = await getOptions();
  await Preference.updateOne(
    { user: userId },
    {
      ...preferences,
      // Anything the store does not have is dropped.
      brands: preferences.brands.filter((brand) => brands.includes(brand)),
      categories: preferences.categories.filter((slug) => categories.some((c) => c.value === slug)),
    },
    { upsert: true, runValidators: true }
  );
  return getPreferences(userId);
}

export async function deletePreferences(userId) {
  await Preference.deleteOne({ user: userId });
}
