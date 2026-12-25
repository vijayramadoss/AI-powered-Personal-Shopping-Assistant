import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

// The only file that talks to the AI provider. It uses plain fetch against the
// OpenAI-style API, which Google Gemini and OpenAI both offer.

// Two calls are made per message, and the Next.js proxy gives up after 30 seconds.
const TIMEOUT_MS = 13_000;

const UNAVAILABLE = 'The assistant is not available right now. You can still browse and search the store.';

export async function chatCompletion(body) {
  const { apiKey, baseUrl, model, reasoningEffort } = env.ai;
  if (!apiKey) {
    throw new AppError(503, 'The assistant is not set up yet. Add AI_API_KEY to backend/.env.');
  }

  let response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        ...(reasoningEffort && { reasoning_effort: reasoningEffort }),
        ...body,
      }),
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
    if (response.status === 429) {
      throw new AppError(429, 'The assistant has reached its usage limit. Please try again later.');
    }
    throw new AppError(503, UNAVAILABLE);
  }

  const data = await response.json().catch(() => null);
  const message = data?.choices?.[0]?.message;
  if (!message) {
    console.error('AI provider sent an answer with no message');
    throw new AppError(503, UNAVAILABLE);
  }
  return message;
}
