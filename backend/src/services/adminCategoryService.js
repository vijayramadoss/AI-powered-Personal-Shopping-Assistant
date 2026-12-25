import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { slugify } from '../utils/slugify.js';

const DUPLICATE_KEY = 11000;

function toCategory(category, productCount = 0) {
  const { id, name, slug, keywords, sortOrder } = category;
  return { id, name, slug, keywords, sortOrder, productCount };
}

async function findCategory(id) {
  const category = mongoose.isValidObjectId(id) && (await Category.findById(id));
  if (!category) throw new AppError(404, 'Category not found');
  return category;
}

export async function listCategories() {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ sortOrder: 1, name: 1 }),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countById = new Map(counts.map(({ _id, count }) => [String(_id), count]));
  return categories.map((category) => toCategory(category, countById.get(category.id) ?? 0));
}

export async function createCategory(data) {
  const slug = slugify(data.name);
  const taken = 'There is already a category with this name';
  if (!slug) {
    throw new AppError(400, 'Please check the highlighted fields', {
      name: 'Use some letters or numbers',
    });
  }
  try {
    return toCategory(await Category.create({ ...data, slug }));
  } catch (error) {
    if (error.code === DUPLICATE_KEY) throw new AppError(409, taken, { name: taken });
    throw error;
  }
}

// The slug never changes: spec lists and links are keyed by it.
export async function updateCategory(id, data) {
  const category = await findCategory(id);
  category.set(data);
  await category.save();
  return toCategory(category, await Product.countDocuments({ category: category._id }));
}

export async function deleteCategory(id) {
  const category = await findCategory(id);
  const count = await Product.countDocuments({ category: category._id });
  if (count) {
    throw new AppError(409, `Move or delete its ${count} products first`);
  }
  await category.deleteOne();
}
