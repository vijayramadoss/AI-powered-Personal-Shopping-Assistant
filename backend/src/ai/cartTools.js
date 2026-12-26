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

export const MAX_CHANGES = 20;

export const cartToolDefinitions = [
  tool('get_product_details', 'Show one product: description, price, stock and specs.', { productId }, ['productId']),
  tool('get_cart', "Show what is in the customer's cart."),
  tool(
    'change_cart',
    'Propose changes to the cart. Put every change the customer asked for in one call.',
    {
      changes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            action: {
              type: 'string',
              enum: ['add', 'remove', 'update', 'empty'],
              description: '"update" sets a new quantity. "empty" removes everything and needs no product.',
            },
            productId,
            quantity,
          },
          required: ['action'],
        },
      },
    },
    ['changes']
  ),
];

const id = z.string().trim().max(120).catch('');
// Missing stays missing. Anything that is not a whole number becomes null.
const amount = z.coerce.number().int().optional().catch(null);

function parse(schema, json, fallback) {
  let raw;
  try {
    raw = JSON.parse(json || '{}');
  } catch {
    raw = {};
  }
  return schema.catch(fallback).parse(raw);
}

export function readCartArguments(json) {
  return parse(z.object({ productId: id }), json, { productId: '' });
}

// A change the model got wrong is dropped, not guessed at.
export function readCartChanges(json) {
  const change = z
    .object({ action: z.enum(['add', 'remove', 'update', 'empty']), productId: id, quantity: amount })
    .nullable()
    .catch(null);
  const schema = z.object({ changes: z.array(change) });
  return parse(schema, json, { changes: [] }).changes.filter(Boolean);
}
