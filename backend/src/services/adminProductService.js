import mongoose from 'mongoose';
import { SPECS } from '../config/specs.js';
import { Cart } from '../models/Cart.js';
import { Category } from '../models/Category.js';
import { DocumentChunk } from '../models/DocumentChunk.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { slugify } from '../utils/slugify.js';
import { refreshProductIndex } from './knowledgeService.js';
import { understandTypo } from './typoService.js';

const PAGE_SIZE = 20;
const PLACEHOLDER_IMAGE = '/products/placeholder.svg';

// Everything the edit form needs, with specs as stored.
function toAdminProduct(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    brand: product.brand,
    category: product.category.slug,
    categoryName: product.category.name,
    price: product.price,
    mrp: product.mrp,
    stock: product.stock,
    description: product.description,
    image: product.image,
    usageTags: product.usageTags,
    specs: product.specs,
    updatedAt: product.updatedAt,
  };
}

async function findProduct(id) {
  const product =
    mongoose.isValidObjectId(id) && (await Product.findById(id).populate('category'));
  if (!product) throw new AppError(404, 'Product not found');
  return product;
}

function nameFilter(q) {
  const pattern = new RegExp(escapeRegex(q), 'i');
  return { $or: [{ name: pattern }, { brand: pattern }] };
}

// Like the store's search, the AI model reads a misspelling.
async function findFilter(q) {
  if (!q) return { filter: {} };
  const exact = nameFilter(q);
  if (await Product.exists(exact)) return { filter: exact };

  const products = await Product.find().populate('category');
  const { correctedQuery: corrected, ids: slugs } = await understandTypo(q, products);
  if (corrected && corrected !== q && (await Product.exists(nameFilter(corrected)))) {
    return { filter: nameFilter(corrected), correctedQuery: corrected };
  }
  const ids = products.filter((p) => slugs.includes(p.slug)).map((p) => p._id);
  return ids.length ? { filter: { _id: { $in: ids } }, nearest: true } : { filter: exact };
}

export async function listProducts({ q, page }) {
  const { filter, ...note } = await findFilter(q);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ name: 1, _id: 1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .populate('category'),
    Product.countDocuments(filter),
  ]);
  return {
    ...note,
    products: products.map(toAdminProduct),
    total,
    page,
    pages: Math.ceil(total / PAGE_SIZE),
  };
}

export async function getProduct(id) {
  return toAdminProduct(await findProduct(id));
}

// What the product form needs to draw itself.
export async function getFormOptions(usageTags) {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
  return {
    usageTags,
    categories: categories.map(({ name, slug }) => ({
      name,
      slug,
      specs: Object.entries(SPECS[slug] ?? {}).map(([key, spec]) => ({ key, ...spec })),
    })),
  };
}

// Checks the category and drops empty specs.
async function prepare(data) {
  const category = await Category.findOne({ slug: data.category });
  if (!category) {
    const message = 'Choose a category';
    throw new AppError(400, 'Please check the highlighted fields', { category: message });
  }
  return {
    ...data,
    category: category._id,
    image: data.image || PLACEHOLDER_IMAGE,
    specs: Object.fromEntries(Object.entries(data.specs).filter(([, value]) => value !== '')),
  };
}

// The model has the last word on specs; its complaint is passed on to the form.
async function save(product) {
  try {
    await product.save();
  } catch (error) {
    if (error.name !== 'ValidationError') throw error;
    const message = Object.values(error.errors)[0].message;
    throw new AppError(400, message);
  }
  await product.populate('category');
  // Not awaited: the admin should not wait for the AI provider.
  refreshProductIndex(product.id);
  return toAdminProduct(product);
}

// Two products can share a name, but not an address.
async function freeSlug(name) {
  const base = slugify(name);
  if (!base) {
    throw new AppError(400, 'Please check the highlighted fields', {
      name: 'Use some letters or numbers',
    });
  }
  let slug = base;
  // "compare" is already used by the comparison request.
  for (let n = 2; slug === 'compare' || (await Product.exists({ slug })); n += 1) {
    slug = `${base}-${n}`;
  }
  return slug;
}

export async function createProduct(data) {
  const prepared = await prepare(data);
  return save(new Product({ ...prepared, slug: await freeSlug(data.name) }));
}

// The slug stays as it was, so links to the product keep working.
export async function updateProduct(id, data) {
  const product = await findProduct(id);
  product.set(await prepare(data));
  return save(product);
}

export async function setStock(id, stock) {
  const product = await findProduct(id);
  await Product.updateOne({ _id: product._id }, { stock });
  product.stock = stock;
  return toAdminProduct(product);
}

// Past orders keep their own copy of the name and price.
export async function deleteProduct(id) {
  const product = await findProduct(id);
  await product.deleteOne();
  await Promise.all([
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
    DocumentChunk.deleteMany({ scope: product.slug }),
  ]);
}
