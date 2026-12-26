// Typing mistakes are handled by the AI model: it is given what was typed and the
// products the store has, and says what was meant. It can only choose from that
// list, and nothing is ever bought or changed on the strength of its answer alone.
import { z } from 'zod';
import { chatCompletion } from '../ai/client.js';
import { typoPrompt } from '../ai/prompts.js';
import { env } from '../config/env.js';

const MAX_IDS = 6;
// The store's search is open to visitors, so the calls it can cause are limited.
const CALLS_PER_MINUTE = 10;
const REMEMBERED = 200;

const NOTHING = { correctedQuery: '', ids: [], sure: false };

const answerSchema = {
  type: 'object',
  properties: {
    correctedQuery: { type: 'string' },
    productIds: { type: 'array', items: { type: 'string' } },
    sure: { type: 'boolean' },
  },
  required: ['correctedQuery', 'productIds', 'sure'],
  additionalProperties: false,
};

const answerShape = z.object({
  correctedQuery: z.string().trim().max(120).catch(''),
  productIds: z.array(z.string()).catch([]),
  sure: z.boolean().catch(false),
});

const memory = new Map(); // the same mistake is not sent twice
let recent = []; // when the last calls were made

// "products" need a slug, name, brand and category name; "inCart" holds the ids
// of those already in the customer's cart. If the AI cannot be reached, the
// answer is simply that nothing was understood.
export async function understandTypo(typed, products, { inCart = [] } = {}) {
  const list = products
    .map((p) => `${p.slug} | ${p.name} | ${p.brand} | ${p.category.name}${inCart.includes(p.id) ? ' | in cart' : ''}`)
    .join('\n');
  const content = `Typed: ${JSON.stringify(typed.slice(0, 120))}\n\nProducts (id | name | brand | category):\n${list}`;
  if (memory.has(content)) return memory.get(content);

  const now = Date.now();
  recent = recent.filter((time) => now - time < 60_000);
  if (!env.ai.apiKey || recent.length >= CALLS_PER_MINUTE) return NOTHING;
  recent.push(now);

  try {
    const message = await chatCompletion({
      messages: [
        { role: 'system', content: typoPrompt },
        { role: 'user', content },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'spelling', strict: true, schema: answerSchema },
      },
    });
    const answer = answerShape.parse(JSON.parse(message.content));
    const known = new Set(products.map((p) => p.slug));
    const ids = [...new Set(answer.productIds)].filter((id) => known.has(id)).slice(0, MAX_IDS);
    const result = { correctedQuery: answer.correctedQuery, ids, sure: answer.sure && ids.length > 0 };

    if (memory.size >= REMEMBERED) memory.delete(memory.keys().next().value);
    memory.set(content, result);
    return result;
  } catch (error) {
    console.error('Could not check the spelling:', error.message);
    return NOTHING;
  }
}
