import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

// The only file that talks to the AI provider. It uses plain fetch against the
// OpenAI-style API, which Google Gemini and OpenAI both offer.

// Two calls are made per message, and the Next.js proxy gives up after 30 seconds.
const TIMEOUT_MS = 13_000;

const UNAVAILABLE = 'The assistant is not available right now. You can still browse and search the store.';

// "Busy" answers usually pass within a moment, so they are tried once more.
const BUSY = [500, 502, 503];
const RETRY_AFTER_MS = 1500;

async function post(path, body, attempt = 1) {
  const { apiKey, baseUrl } = env.ai;
  if (!apiKey) {
    throw new AppError(503, 'The assistant is not set up yet. Add AI_API_KEY to backend/.env.');
  }

  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error('AI request failed:', error.message);
    throw new AppError(503, UNAVAILABLE);
  }

  if (!response.ok) {
    // The details are for the developer's terminal, never for the customer.
    const details = await response.text().catch(() => '');
    console.error(`AI provider answered ${response.status}: ${details.slice(0, 500)}`);
    if (attempt === 1 && BUSY.includes(response.status)) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER_MS));
      return post(path, body, 2);
    }
    if (response.status === 429) {
      throw new AppError(429, 'The assistant has reached its usage limit. Please try again later.');
    }
    throw new AppError(503, UNAVAILABLE);
  }

  return response.json().catch(() => null);
}

export async function chatCompletion(body) {
  const { model, reasoningEffort } = env.ai;
  const data = await post('/chat/completions', {
    model,
    ...(reasoningEffort && { reasoning_effort: reasoningEffort }),
    ...body,
  });
  const message = data?.choices?.[0]?.message;
  if (!message) {
    console.error('AI provider sent an answer with no message');
    throw new AppError(503, UNAVAILABLE);
  }
  return message;
}

// One vector per input text, in the same order.
export async function createEmbeddings(inputs) {
  const { embeddingModel, embeddingDimensions } = env.ai;
  const data = await post('/embeddings', {
    model: embeddingModel,
    input: inputs,
    dimensions: embeddingDimensions,
  });
  const vectors = [...(data?.data ?? [])]
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((item) => item.embedding);
  if (vectors.length !== inputs.length || !vectors.every((v) => Array.isArray(v) && v.length)) {
    console.error(`AI provider returned ${vectors.length} embeddings for ${inputs.length} texts`);
    throw new AppError(503, UNAVAILABLE);
  }
  return vectors;
}
