import { z } from 'zod';

export const compareToolDefinition = {
  type: 'function',
  function: {
    name: 'compare_products',
    description: 'Compare two or three products from the same category.',
    parameters: {
      type: 'object',
      properties: {
        productIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Ids taken from the products shown earlier',
        },
        useCase: { type: 'string', description: 'What the customer will use it for, if said' },
      },
      required: ['productIds'],
    },
  },
};

const argumentsSchema = z.object({
  productIds: z.array(z.string().trim().toLowerCase().max(80)).catch([]),
  useCase: z.string().trim().max(100).catch(''),
});

export function readCompareArguments(json) {
  let raw;
  try {
    raw = JSON.parse(json || '{}');
  } catch {
    raw = {};
  }
  const args = argumentsSchema.catch({ productIds: [], useCase: '' }).parse(raw);
  return { ...args, productIds: [...new Set(args.productIds)].slice(0, 3) };
}
