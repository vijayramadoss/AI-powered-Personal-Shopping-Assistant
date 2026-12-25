// Corrects misspelled search words against the words the store actually uses,
// so "kestral hedphones" becomes "kestrel headphones".
import { editDistance } from './matchName.js';

// Longer words can be further out.
const allowedEdits = (word) => (word.length >= 8 ? 3 : word.length >= 5 ? 2 : 1);

export function correctSpelling(text, vocabulary) {
  const known = [...new Set(vocabulary.flatMap((t) => String(t).toLowerCase().match(/[a-z0-9]+/g) ?? []))];

  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      // Short words and numbers are left alone, and so is the start of a known word.
      if (lower.length < 3 || /\d/.test(lower) || known.some((k) => k.startsWith(lower))) return word;

      let best = word;
      let distance = allowedEdits(lower) + 1;
      for (const candidate of known) {
        const edits = editDistance(lower, candidate);
        if (edits < distance) [best, distance] = [candidate, edits];
      }
      return best;
    })
    .join(' ');
}
