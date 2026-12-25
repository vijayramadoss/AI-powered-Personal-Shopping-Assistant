// Loads the catalogue: npm run seed
// Safe to run again. It overwrites the catalogue's own products, removes the old
// made-up ones, and never touches users or products you added yourself.
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { Category } from '../src/models/Category.js';
import { Product } from '../src/models/Product.js';
import { categories, products } from '../src/seed/catalogue.js';
import { retiredSlugs } from '../src/seed/retiredSlugs.js';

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

  const { deletedCount } = await Product.deleteMany({ slug: { $in: retiredSlugs } });
  if (deletedCount) console.log(`Removed ${deletedCount} old made-up products`);

  // One from each category in turn, so the front page shows a mix of products.
  const queues = categories.map((c) => products.filter((p) => p.category === c.slug));
  const mixed = [];
  while (queues.some((queue) => queue.length)) {
    for (const queue of queues) if (queue.length) mixed.push(queue.shift());
  }

  for (const product of mixed) {
    await upsert(Product, { ...product, category: categoryIds[product.category] });
  }

  console.log(`Seeded ${categories.length} categories and ${products.length} products`);
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
