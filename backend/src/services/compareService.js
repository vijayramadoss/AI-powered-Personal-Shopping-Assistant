import { z } from 'zod';
import { chatCompletion } from '../ai/client.js';
import { comparisonPrompt } from '../ai/prompts.js';
import { BETTER_SPECS } from '../config/ranking.js';
import { describeSpecs, SPECS } from '../config/specs.js';
import { Product } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';

const rupees = (value) => `₹${value.toLocaleString('en-IN')}`;

// Keeps the order the products were asked for.
async function findProducts(slugs) {
  const found = await Product.find({ slug: { $in: slugs } }).populate('category');
  const products = slugs.map((slug) => found.find((p) => p.slug === slug)).filter(Boolean);
  if (products.length !== slugs.length) throw new AppError(404, 'One of these products was not found');
  if (new Set(products.map((p) => p.category.slug)).size > 1) {
    throw new AppError(400, 'Only products from the same category can be compared');
  }
  return products;
}

// Which columns have the best figure in a row. Nothing is marked if all are equal.
function bestOf(values, direction) {
  const numbers = values.filter((v) => typeof v === 'number');
  if (!direction || numbers.length < 2 || new Set(numbers).size === 1) return values.map(() => false);
  const best = direction === 'higher' ? Math.max(...numbers) : Math.min(...numbers);
  return values.map((v) => v === best);
}

function buildRows(products) {
  const category = products[0].category.slug;
  const specs = products.map((p) => describeSpecs(category, p.specs));

  const rows = [
    { label: 'Price', values: products.map((p) => rupees(p.price)), best: bestOf(products.map((p) => p.price), 'lower') },
    {
      label: 'Rating',
      // A product nobody has rated has no score, which is not the same as zero.
      values: products.map((p) => (p.ratingCount ? `${p.rating} (${p.ratingCount})` : 'No ratings yet')),
      best: bestOf(products.map((p) => (p.ratingCount ? p.rating : undefined)), 'higher'),
    },
    {
      label: 'Availability',
      values: products.map((p) => (p.stock > 0 ? 'In stock' : 'Out of stock')),
      best: products.map(() => false),
    },
  ];

  for (const [key, spec] of Object.entries(SPECS[category] ?? {})) {
    const display = specs.map((list) => list.find((item) => item.key === key)?.display);
    if (display.every((value) => value === undefined)) continue;
    rows.push({
      label: spec.label,
      values: display.map((value) => value ?? 'Not listed'),
      best: bestOf(products.map((p) => p.specs?.[key]), BETTER_SPECS[key]),
    });
  }
  return rows;
}

export async function getComparison(slugs) {
  const products = await findProducts(slugs);
  return {
    category: { name: products[0].category.name, slug: products[0].category.slug },
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      image: p.image,
      inStock: p.stock > 0,
    })),
    rows: buildRows(products),
  };
}

const answerSchema = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    products: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          bestFor: { type: 'string' },
          drawback: { type: 'string' },
        },
        required: ['id', 'bestFor', 'drawback'],
        additionalProperties: false,
      },
    },
  },
  required: ['summary', 'products'],
  additionalProperties: false,
};

const answerShape = z.object({
  summary: z.string().trim().min(1),
  products: z.array(z.object({ id: z.string(), bestFor: z.string(), drawback: z.string() })),
});

// The AI only puts the table into words.
export async function explainComparison(slugs, useCase) {
  const unique = [...new Set(slugs)];
  if (unique.length < 2) throw new AppError(400, 'Choose two different products');
  const products = await findProducts(unique);
  const rows = buildRows(products);

  const table = products.map((product, column) => ({
    id: product.slug,
    name: product.name,
    goodFor: product.usageTags,
    ...Object.fromEntries(rows.map((row) => [row.label, row.values[column]])),
  }));

  const message = await chatCompletion({
    messages: [
      { role: 'system', content: comparisonPrompt },
      {
        role: 'user',
        content: `Customer's use: ${useCase || 'not given'}\n\nProducts (JSON):\n${JSON.stringify(table)}`,
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: { name: 'comparison', strict: true, schema: answerSchema },
    },
  });

  let answer;
  try {
    answer = answerShape.parse(JSON.parse(message.content));
  } catch {
    console.error('AI comparison did not match the expected format');
    throw new AppError(503, 'The assistant could not explain this comparison. Please try again.');
  }

  return {
    summary: answer.summary,
    // In table order, with the name from the database. Unknown ids are ignored.
    products: products.flatMap((product) => {
      const item = answer.products.find((entry) => entry.id === product.slug);
      return item
        ? [{ slug: product.slug, name: product.name, bestFor: item.bestFor, drawback: item.drawback }]
        : [];
    }),
  };
}
