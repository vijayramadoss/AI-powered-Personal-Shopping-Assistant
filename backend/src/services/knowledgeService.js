import { createHash } from 'node:crypto';
import { z } from 'zod';
import { chatCompletion, createEmbeddings } from '../ai/client.js';
import { questionPrompt } from '../ai/prompts.js';
import { env } from '../config/env.js';
import { describeSpecs } from '../config/specs.js';
import { DocumentChunk } from '../models/DocumentChunk.js';
import { Product } from '../models/Product.js';
import { categoryDocuments, productNotes, storeDocuments } from '../seed/documents.js';
import { AppError } from '../utils/AppError.js';
import { chunkText } from '../utils/chunkText.js';

// This is retrieval-augmented generation (RAG): find the passages closest in
// meaning to the question, then let the model answer from those alone.

export const VECTOR_INDEX = 'document_chunks';
const PASSAGES = 6;
const BATCH_SIZE = 20;

function toChunks(key, scope, title, text) {
  return chunkText(text).map((piece, i) => ({ key: `${key}:${i}`, scope, title, text: piece }));
}

// Price and stock are left out: they change, so they are read fresh instead.
function productChunks(product) {
  const specs = describeSpecs(product.category.slug, product.specs)
    .map((spec) => `${spec.label}: ${spec.display}.`)
    .join(' ');
  const about = `${product.name} is made by ${product.brand}. ${product.description} ${
    product.usageTags.length ? `Good for: ${product.usageTags.join(', ')}. ` : ''
  }`;
  const notes = productNotes[product.slug] ?? {};

  return [
    ['about', 'About', about],
    ['specs', 'Specifications', specs],
    ['box', 'In the box', notes.box],
    ['notes', 'Good to know', notes.notes],
  ].flatMap(([part, heading, text]) =>
    text
      ? toChunks(`${product.slug}:${part}`, product.slug, `${product.name}: ${heading}`, text)
      : []
  );
}

async function allChunks() {
  const products = await Product.find().populate('category');
  return [
    ...storeDocuments.flatMap((doc, i) => toChunks(`store:${i}`, 'store', doc.title, doc.text)),
    ...Object.entries(categoryDocuments).flatMap(([slug, docs]) =>
      docs.flatMap((doc, i) =>
        toChunks(`category:${slug}:${i}`, `category:${slug}`, doc.title, doc.text)
      )
    ),
    ...products.flatMap(productChunks),
  ];
}

const hashOf = (chunk) =>
  createHash('sha256')
    .update([env.ai.embeddingModel, chunk.scope, chunk.title, chunk.text].join('\n'))
    .digest('hex');

// Embeds the passages that are new or changed, and drops the ones in "within"
// that no longer exist.
async function syncChunks(chunks, within, embed) {
  const stored = new Map(
    (await DocumentChunk.find(within, 'key hash')).map((chunk) => [chunk.key, chunk.hash])
  );
  const changed = chunks.filter((chunk) => stored.get(chunk.key) !== hashOf(chunk));

  for (let start = 0; start < changed.length; start += BATCH_SIZE) {
    const batch = changed.slice(start, start + BATCH_SIZE);
    const vectors = await embed(batch.map((chunk) => `${chunk.title}\n${chunk.text}`));
    await DocumentChunk.bulkWrite(
      batch.map((chunk, i) => ({
        updateOne: {
          filter: { key: chunk.key },
          update: { $set: { ...chunk, hash: hashOf(chunk), embedding: vectors[i] } },
          upsert: true,
        },
      }))
    );
  }

  const { deletedCount } = await DocumentChunk.deleteMany({
    ...within,
    key: { $nin: chunks.map((chunk) => chunk.key) },
  });
  return { total: chunks.length, embedded: changed.length, removed: deletedCount };
}

// Everything. "embed" can be replaced to add retries.
export async function indexDocuments(embed = createEmbeddings) {
  return syncChunks(await allChunks(), {}, embed);
}

// One product, after an admin adds or edits it, so questions are answered from
// the new text. A failure is only logged: "npm run index-docs" can repair it.
export async function refreshProductIndex(productId) {
  if (!env.ai.apiKey) return;
  try {
    const product = await Product.findById(productId).populate('category');
    if (product) {
      await syncChunks(productChunks(product), { scope: product.slug }, createEmbeddings);
    }
  } catch (error) {
    console.error('Could not update the search index:', error.message);
  }
}

// Atlas Vector Search: the passages whose embeddings are closest to the question's.
async function findPassages(question, scopes) {
  const [queryVector] = await createEmbeddings([question]);
  return DocumentChunk.aggregate([
    {
      $vectorSearch: {
        index: VECTOR_INDEX,
        path: 'embedding',
        queryVector,
        filter: { scope: { $in: scopes } },
        numCandidates: 100,
        limit: PASSAGES,
      },
    },
    { $project: { _id: 0, title: 1, text: 1 } },
  ]);
}

// Semantic search for products: whose description is closest in meaning?
// Gives an empty list if search is unavailable, since it is only a helper.
export async function similarProducts(query, slugs, limit) {
  try {
    const [queryVector] = await createEmbeddings([query]);
    const found = await DocumentChunk.aggregate([
      {
        $vectorSearch: {
          index: VECTOR_INDEX,
          path: 'embedding',
          queryVector,
          filter: { scope: { $in: slugs } },
          numCandidates: 100,
          limit: limit * 4,
        },
      },
      { $project: { _id: 0, scope: 1 } },
    ]);
    // Several passages can belong to one product.
    return [...new Set(found.map((chunk) => chunk.scope))].slice(0, limit);
  } catch (error) {
    console.error('Similar product search failed:', error.message);
    return [];
  }
}

const answerSchema = {
  type: 'object',
  properties: {
    answered: { type: 'boolean' },
    answer: { type: 'string' },
    sources: { type: 'array', items: { type: 'integer' } },
  },
  required: ['answered', 'answer', 'sources'],
  additionalProperties: false,
};

const answerShape = z.object({
  answered: z.boolean(),
  answer: z.string().trim(),
  sources: z.array(z.number()).catch([]),
});

function currentListing(product) {
  const stock = product.stock > 0 ? 'In stock' : 'Out of stock';
  const rating = product.ratingCount
    ? `Rated ${product.rating} out of 5 by ${product.ratingCount} customers.`
    : 'No customer ratings yet.';
  return {
    title: 'Store listing',
    text: `${product.name} costs ₹${product.price.toLocaleString('en-IN')}. ${stock}. ${rating}`,
  };
}

// "product" is null for questions about the store itself.
export async function answerQuestion(product, question) {
  const scopes = product
    ? [product.slug, `category:${product.category.slug}`, 'store']
    : ['store', ...Object.keys(categoryDocuments).map((slug) => `category:${slug}`)];

  const found = await findPassages(
    product ? `${product.name}: ${question}` : question,
    scopes
  );
  if (!found.length) {
    console.error('No passages found. Has "npm run index-docs" been run, and is the index ready?');
    throw new AppError(503, 'Product information is not ready yet. Please try again later.');
  }

  const passages = product ? [currentListing(product), ...found] : found;
  const message = await chatCompletion({
    messages: [
      { role: 'system', content: questionPrompt },
      {
        role: 'user',
        content: `Question: ${question}\n\nPassages:\n${passages
          .map((p, i) => `[${i + 1}] ${p.title}\n${p.text}`)
          .join('\n\n')}`,
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: { name: 'answer', strict: true, schema: answerSchema },
    },
  });

  let result;
  try {
    result = answerShape.parse(JSON.parse(message.content));
  } catch {
    console.error('AI answer to a question did not match the expected format');
    throw new AppError(503, 'The assistant could not answer that. Please try again.');
  }

  if (!result.answered || !result.answer) {
    const about = product ? ` about the ${product.name}` : '';
    return { answered: false, answer: `I don't have that information${about}.`, sources: [] };
  }

  // Source titles come from the passages sent, so they cannot be made up.
  const sources = [...new Set(result.sources.map((n) => passages[n - 1]?.title).filter(Boolean))];
  return { answered: true, answer: result.answer, sources };
}

export async function askAboutProduct(slug, question) {
  const product = await Product.findOne({ slug }).populate('category');
  if (!product) throw new AppError(404, 'Product not found');
  return answerQuestion(product, question);
}
