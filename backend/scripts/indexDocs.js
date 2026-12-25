// Builds the search index for product questions: npm run index-docs
// Run it after "npm run seed", and again whenever documents or products change.
import { setTimeout as wait } from 'node:timers/promises';
import mongoose from 'mongoose';
import { createEmbeddings } from '../src/ai/client.js';
import { env } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { DocumentChunk } from '../src/models/DocumentChunk.js';
import { indexDocuments, VECTOR_INDEX } from '../src/services/knowledgeService.js';

// Free plans allow only so many requests a minute, so wait and carry on.
async function embedPatiently(inputs) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await createEmbeddings(inputs);
    } catch (error) {
      if (error.status !== 429 || attempt === 5) throw error;
      console.log('Reached the usage limit. Waiting one minute...');
      await wait(65_000);
    }
  }
}

// Creates the Atlas Vector Search index once, and waits until it can be used.
async function ensureVectorIndex() {
  const { collection } = DocumentChunk;
  const sample = await DocumentChunk.findOne({}, 'embedding');
  const dimensions = sample.embedding.length;

  const [existing] = await collection.listSearchIndexes(VECTOR_INDEX).toArray();
  const definition = {
    fields: [
      { type: 'vector', path: 'embedding', numDimensions: dimensions, similarity: 'cosine' },
      { type: 'filter', path: 'scope' },
    ],
  };
  if (!existing) {
    await collection.createSearchIndex({ name: VECTOR_INDEX, type: 'vectorSearch', definition });
  } else if (existing.latestDefinition?.fields?.[0]?.numDimensions !== dimensions) {
    await collection.updateSearchIndex(VECTOR_INDEX, definition);
  }

  console.log('Waiting for the vector search index (up to a few minutes)...');
  for (let i = 0; i < 60; i += 1) {
    const [index] = await collection.listSearchIndexes(VECTOR_INDEX).toArray();
    if (index?.queryable) return console.log('Vector search index is ready.');
    await wait(5000);
  }
  console.log('The index is still building. Check Atlas > Search; questions work once it is ready.');
}

try {
  if (!env.ai.apiKey) throw new Error('AI_API_KEY is missing from backend/.env');
  await connectDatabase();
  await DocumentChunk.init();
  const { total, embedded, removed } = await indexDocuments(embedPatiently);
  console.log(`${total} passages: ${embedded} embedded, ${removed} removed`);
  await ensureVectorIndex();
} catch (error) {
  console.error('Indexing failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
