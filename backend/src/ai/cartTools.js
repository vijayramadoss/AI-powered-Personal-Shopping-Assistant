import { z } from 'zod';

// The model can only ask for these. Cart changes are proposals: nothing happens
// until the customer presses Confirm.

const productId = { type: 'string', description: 'Id of the product, or its exact name' };
const quantity = { type: 'integer', description: 'How many' };

function tool(name, description, properties = {}, required = []) {
  return {
    type: 'function',
    function: { name, description, parameters: { type: 'object', properties, required } },
  };
}

export const cartToolDefinitions = [
  tool('get_product_details', 'Show one product: description, price, stock and specs.', { productId }, ['productId']),
  tool('get_cart', "Show what is in the customer's cart."),
  tool('add_to_cart', 'Propose adding a product to the cart.', { productId, quantity }, ['productId']),
  tool('remove_from_cart', 'Propose removing a product from the cart.', { productId }, ['productId']),
  tool('update_cart_quantity', 'Propose a new quantity for a product already in the cart.', { productId, quantity }, ['productId', 'quantity']),
];

export const CART_CHANGES = ['add_to_cart', 'remove_from_cart', 'update_cart_quantity'];

const argumentsSchema = z.object({
  productId: z.string().trim().max(120).catch(''),
  // Missing stays missing. Anything that is not a whole number becomes null.
  quantity: z.coerce.number().int().optional().catch(null),
});

export function readCartArguments(json) {
  let raw;
  try {
    raw = JSON.parse(json || '{}');
  } catch {
    raw = {};
  }
  return argumentsSchema.catch({ productId: '' }).parse(raw);
}
