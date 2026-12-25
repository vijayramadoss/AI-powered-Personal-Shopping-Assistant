import { z } from 'zod';

export const questionToolDefinition = {
  type: 'function',
  function: {
    name: 'answer_product_question',
    description:
      'Look up the store documents to answer a question about one product, or about delivery, returns, warranty or payment.',
    parameters: {
      type: 'object',
      properties: {
        productId: { type: 'string', description: 'Id of the product asked about, if any' },
        question: { type: 'string', description: 'The question, in a full sentence' },
      },
      required: ['question'],
    },
  },
};

const argumentsSchema = z.object({
  productId: z.string().trim().toLowerCase().max(80).optional().catch(undefined),
  question: z.string().trim().min(3).max(300).optional().catch(undefined),
});

export function readQuestionArguments(json) {
  let raw;
  try {
    raw = JSON.parse(json || '{}');
  } catch {
    raw = {};
  }
  return argumentsSchema.catch({}).parse(raw);
}
