const MAX_CHARS = 500;

// Splits a long text into pieces that end at sentence boundaries. Each new
// piece repeats the last sentence of the one before, so no thought is cut off.
export function chunkText(text, maxChars = MAX_CHARS) {
  const sentences = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  const chunks = [];
  let current = [];

  for (const sentence of sentences) {
    if (current.length && [...current, sentence].join(' ').length > maxChars) {
      chunks.push(current.join(' '));
      const last = current.at(-1);
      current = `${last} ${sentence}`.length <= maxChars ? [last] : [];
    }
    current.push(sentence);
  }
  if (current.length) chunks.push(current.join(' '));
  return chunks;
}
