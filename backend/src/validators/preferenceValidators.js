import { z } from 'zod';
import { USAGE_TAGS } from '../ai/searchTool.js';
import { PRIORITIES } from '../config/ranking.js';

const list = (item) =>
  z
    .array(item, 'Choose from the list')
    .max(30, 'Too many choices')
    .default([])
    .transform((values) => [...new Set(values)]);

const budget = z
  .number('Enter a number')
  .int('Use whole rupees')
  .min(0, 'Cannot be negative')
  .max(10_000_000, 'That is too large')
  .nullable()
  .default(null);

export const preferenceSchema = z
  .object({
    brands: list(z.string().max(40)),
    categories: list(z.string().max(40)),
    priorities: list(z.enum(Object.keys(PRIORITIES), 'Unknown choice')),
    interests: list(z.enum(USAGE_TAGS, 'Unknown choice')),
    budgetMin: budget,
    budgetMax: budget,
  })
  .refine((p) => p.budgetMin === null || p.budgetMax === null || p.budgetMin <= p.budgetMax, {
    path: ['budgetMax'],
    message: 'Maximum must be at least the minimum',
  });
