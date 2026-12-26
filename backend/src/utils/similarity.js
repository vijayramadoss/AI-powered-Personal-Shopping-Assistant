// How alike two embeddings are: 1 means the same direction.
export function cosine(a, b) {
  let dot = 0;
  let lengthA = 0;
  let lengthB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    lengthA += a[i] * a[i];
    lengthB += b[i] * b[i];
  }
  return lengthA && lengthB ? dot / Math.sqrt(lengthA * lengthB) : 0;
}

// Spreads scores from 0 (least alike) to 1 (most alike), because embeddings of
// similar products are all close together.
export function spread(scores) {
  const values = [...scores.values()];
  const low = Math.min(...values);
  const high = Math.max(...values);
  return new Map([...scores].map(([key, v]) => [key, high === low ? 1 : (v - low) / (high - low)]));
}
