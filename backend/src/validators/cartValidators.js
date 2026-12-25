import { z } from 'zod';
import { MAX_PER_ITEM } from '../models/Cart.js';

const quantity = z
  .number('Enter a quantity')
  .int('Quantity must be a whole number')
  .min(1, 'Quantity must be at least 1')
  .max(MAX_PER_ITEM, `You can buy up to ${MAX_PER_ITEM} of one product`);

export const addItemSchema = z.object({
  productId: z.string().regex(/^[a-f\d]{24}$/i, 'That product does not exist'),
  quantity: quantity.default(1),
});

export const updateItemSchema = z.object({ quantity });
