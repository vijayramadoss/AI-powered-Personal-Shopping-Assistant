// Loads the sample catalogue: npm run seed
// Safe to run again. It updates the sample products and never touches users or
// products you added yourself.
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { Category } from '../src/models/Category.js';
import { Product } from '../src/models/Product.js';
import { categories, products } from '../src/seed/catalogue.js';

async function upsert(Model, data) {
  // save() runs the schema validation, which a bulk update would skip.
  const document = (await Model.findOne({ slug: data.slug })) ?? new Model();
  document.set(data);
  await document.save();
  return document;
}

try {
  await connectDatabase();
  await Promise.all([Category.init(), Product.init()]);

  const categoryIds = {};
  for (const category of categories) {
    categoryIds[category.slug] = (await upsert(Category, category))._id;
  }

  for (const product of products) {
    await upsert(Product, { ...product, category: categoryIds[product.category] });
  }

  console.log(`Seeded ${categories.length} categories and ${products.length} products`);
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
