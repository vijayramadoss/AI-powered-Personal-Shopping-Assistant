// Reads every environment variable in one place, so a missing value stops the
// server at startup with a clear message instead of failing later.
const MIN_SECRET_LENGTH = 32;

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is missing. Add it to backend/.env (see .env.example).`);
  }
  return value;
}

const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < MIN_SECRET_LENGTH) {
  throw new Error(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters.`);
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  isProduction: process.env.NODE_ENV === 'production',
  mongoUri: required('MONGODB_URI'),
  jwtSecret,
  // The assistant is optional: without a key the rest of the store still works.
  // Any provider with an OpenAI-style "chat completions" API works here.
  ai: {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: (
      process.env.AI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai'
    ).replace(/\/+$/, ''),
    model: process.env.AI_MODEL || 'gemini-3.5-flash-lite',
    reasoningEffort: process.env.AI_REASONING_EFFORT || '',
    // Turns text into numbers for searching the product documents.
    embeddingModel: process.env.AI_EMBEDDING_MODEL || 'gemini-embedding-001',
    embeddingDimensions: 768,
    // Match needs by meaning and let the model re-rank. "off" goes back to the tags.
    matchByNeed: process.env.MATCH_BY_NEED !== 'off',
  },
};
