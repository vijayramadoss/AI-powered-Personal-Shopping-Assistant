import { z } from 'zod';
import { USAGE_TAGS } from '../ai/searchTool.js';
import { ORDER_STATUSES } from '../models/Order.js';

const text = (min, max) =>
  z
    .string()
    .trim()
    .min(min, `Use at least ${min} characters`)
    .max(max, `Use up to ${max} characters`);

const wholeNumber = (min, max) =>
  z
    .number('Enter a number')
    .int('Use a whole number')
    .min(min, `Must be at least ${min}`)
    .max(max, `Must be at most ${max}`);

const stock = wholeNumber(0, 100_000);

export const productSchema = z.object({
  name: text(2, 120),
  brand: text(1, 60),
  category: text(1, 80),
  price: wholeNumber(1, 10_000_000),
  mrp: wholeNumber(1, 10_000_000).nullable().optional(),
  stock,
  description: text(10, 2000),
  // A file in frontend/public/products. Left empty, a plain placeholder is used.
  image: z
    .string()
    .trim()
    .regex(/^(\/products\/[\w-]+\.(svg|png|jpg|jpeg|webp))?$/, 'Use a path like /products/my-photo.jpg')
    .default(''),
  usageTags: z.array(z.enum(USAGE_TAGS)).max(USAGE_TAGS.length).default([]),
  // Which names and types are allowed depends on the category (config/specs.js).
  specs: z
    .record(z.string(), z.union([z.string().trim().max(100), z.number().min(0), z.boolean()]))
    .default({}),
});

// When editing, stock is sent only if the admin changed it, so that saving a
// description does not undo what customers bought in the meantime.
export const productUpdateSchema = productSchema.extend({ stock: stock.optional() });

export const stockSchema = z.object({ stock });

export const categorySchema = z.object({
  name: text(2, 40),
  keywords: z.array(z.string().trim().toLowerCase().min(1).max(30)).max(15, 'Use up to 15 words').default([]),
  sortOrder: wholeNumber(0, 999).default(0),
});

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES, 'Unknown status') });

const page = z.coerce.number().int().min(1).max(1000).default(1);

export const adminProductQuerySchema = z.object({ q: z.string().trim().max(80).optional(), page });

export const adminOrderQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES, 'Unknown status').optional(),
  page,
});
