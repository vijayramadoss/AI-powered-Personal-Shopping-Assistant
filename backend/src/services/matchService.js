// Matches what a customer needs against each product's description and specs, by
// meaning. Nobody has to tag a product "good for video editing" for this to work.
import { createEmbeddings } from '../ai/client.js';
import { env } from '../config/env.js';
import { DocumentChunk } from '../models/DocumentChunk.js';
import { cosine, spread } from '../utils/similarity.js';

// Gives a score from 0 to 1 for each product, or null if matching is not
// possible, so that the search can carry on without it.
export async function needScores(need, products) {
  if (!env.ai.matchByNeed || !products.length) return null;
  try {
    const chunks = await DocumentChunk.find(
      { scope: { $in: products.map((p) => p.slug) }, key: /:(about|specs):/ },
      'scope embedding'
    ).lean();
    if (!chunks.length) return null; // "npm run index-docs" has not been run

    const [wanted] = await createEmbeddings([need]);
    const scores = new Map();
    for (const chunk of chunks) {
      const score = cosine(wanted, chunk.embedding);
      scores.set(chunk.scope, Math.max(score, scores.get(chunk.scope) ?? -1));
    }
    return spread(scores);
  } catch (error) {
    console.error('Matching by need failed:', error.message);
    return null;
  }
}
