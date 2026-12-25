import { z } from 'zod';
import { MAX_COMPARED } from './productValidators.js';

export const messageSchema = z.object({
  message: z
    .string('Type a message')
    .trim()
    .min(1, 'Type a message')
    .max(500, 'Please keep it under 500 characters'),
});

export const compareSchema = z.object({
  products: z
    .array(z.string().trim().max(80), 'Choose products to compare')
    .min(2, 'Choose at least 2 products')
    .max(MAX_COMPARED, 'Compare up to 3 products'),
  useCase: z.string().trim().max(100, 'Please keep it short').default(''),
});

export const askSchema = z.object({
  product: z.string('Choose a product').trim().toLowerCase().min(1).max(80),
  question: z
    .string('Type a question')
    .trim()
    .min(3, 'Type a question')
    .max(300, 'Please keep it under 300 characters'),
});
