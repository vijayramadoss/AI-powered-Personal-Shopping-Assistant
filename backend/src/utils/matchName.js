// Finds which product a customer means, allowing for typos ("iphon 17"),
// half words ("code") and split words ("code book"). Plain functions, no database.

const FILLER = new Set(['the', 'a', 'an', 'my', 'one', 'please', 'of', 'from', 'to']);

// Words that are part of asking, not part of a product's name.
const ASKING = new Set(
  ('what whats is are was about tell show give find search get got want need looking for i you we me it this ' +
    'that there any can could do does have has how much price cost details detail info information specs spec ' +
    'buy available stock good worth and or with in on hi hello hey thanks s 5g 4g 4k best cheap cheaper ' +
    'something anything everything light study office programming gaming travel creative budget camera music fitness battery').split(' ')
);

const words = (text) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

// How many single-letter edits (add, drop, change, swap) turn one word into another.
export function editDistance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

// 1 for the same word, less for a near miss, 0 for a different word.
function likeness(typed, actual) {
  if (typed === actual) return 1;
  // Numbers must be exact: "Watch 3" is not "Watch 2".
  if (/\d/.test(typed) || /\d/.test(actual) || typed.length < 3) return 0;
  if (typed.length >= 4 && actual.startsWith(typed)) return 0.9;
  // Longer words can be further out: "lenvo" is still Lenovo.
  const allowed = typed.length >= 8 ? 3 : typed.length >= 5 ? 2 : 1;
  const edits = editDistance(typed, actual);
  return edits <= allowed ? 0.85 - edits * 0.1 : 0;
}

const best = (word, list) => Math.max(0, ...list.map((other) => likeness(word, other)));

// Joins "mac book" into "macbook", and splits "macbookair", to fit the name.
function fitSpacing(typed, nameWords) {
  const runTogether = new Map(
    nameWords.slice(1).map((word, i) => [nameWords[i] + word, [nameWords[i], word]])
  );
  const joined = [];
  for (let i = 0; i < typed.length; i += 1) {
    const pair = typed[i] + (typed[i + 1] ?? '');
    if (typed[i + 1] && nameWords.includes(pair)) {
      joined.push(pair);
      i += 1;
    } else {
      joined.push(...(runTogether.get(typed[i]) ?? [typed[i]]));
    }
  }
  return joined;
}

// "products" need a name and categoryWords. Returns the best matches: one item
// when it is clear which is meant, several when it could be any of them.
// With allowGeneric, "the watch" is enough (used for the few items in a cart).
export function matchByName(query, products, { allowGeneric = false } = {}) {
  const typed = words(query).filter((word) => !FILLER.has(word));
  if (!typed.length) return [];

  // "laptop" says what kind of thing, even when it is also part of a name.
  const kinds = new Set(products.flatMap((product) => product.categoryWords.flatMap(words)));

  const scored = products.flatMap((product) => {
    const nameWords = words(product.name);
    const generic = product.categoryWords.flatMap(words);
    let score = 0;
    const used = new Set();
    let distinctive = false;
    let namedWords = 0;

    for (const word of fitSpacing(typed, nameWords)) {
      const inName = best(word, nameWords);
      const inCategory = best(word, generic);
      // Every word typed has to fit this product somehow.
      if (!inName && !inCategory) return [];
      if (inName) {
        nameWords.forEach((w) => likeness(word, w) === inName && used.add(w));
        namedWords += 1;
        // A number on its own ("iphone 15") does not identify anything.
        if (!kinds.has(word) && /[a-z]/.test(word)) distinctive = true;
      }
      score += Math.max(inName, inCategory * 0.5);
    }
    if (!distinctive && !allowGeneric) return [];
    // With two or more words of the name typed, prefer the most completely
    // covered one: "watch 3" means "Watch 3" rather than "Watch 3 Pro".
    const bonus = namedWords >= 2 ? used.size / nameWords.length / 10 : 0;
    return [{ product, score: score + bonus }];
  });

  const top = Math.max(0, ...scored.map((item) => item.score));
  return scored.filter((item) => top - item.score < 0.001).map((item) => item.product);
}

// For spellings too far off to act on ("tmp trl"): names that are still the
// nearest, to offer as a choice.
export function closestNames(query, products, limit = 3) {
  const typed = words(query).filter((word) => !FILLER.has(word) && /[a-z]{3}/.test(word));
  if (!typed.length) return [];

  const closeness = (word, other) => 1 - editDistance(word, other) / Math.max(word.length, other.length);
  return products
    .map((product) => {
      const nameWords = words(product.name);
      const each = typed.map((word) => Math.max(...nameWords.map((other) => closeness(word, other))));
      return { product, score: each.reduce((sum, v) => sum + v, 0) / each.length };
    })
    .filter((item) => item.score >= 0.55)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.product);
}

// Does a chat message name a product? Used when the model did not say so itself.
// Gives the words that look like the name ("whats ruz l3" gives "ruz l3"), or null.
export function productMentioned(message, products) {
  const left = words(message).filter((word) => !FILLER.has(word) && !ASKING.has(word));
  if (!left.length) return null;

  // Model names such as "l3" or "x9". "5g" and "4k" are features, not names.
  const isModel = (word) => /^[a-z]+\d+[a-z]*$/.test(word);

  // All the words left, then short runs of them around a model name.
  const spans = left.length <= 4 ? [left] : [];
  for (const size of [3, 2]) {
    for (let start = 0; start + size <= left.length; start += 1) {
      const span = left.slice(start, start + size);
      if (span.some(isModel)) spans.push(span);
    }
  }
  const known = spans.find((span) => matchByName(span.join(' '), products).length);
  if (known) return known.join(' ');

  // A model name the store does not have is still a name.
  const at = left.findIndex(isModel);
  return at === -1 ? null : left.slice(Math.max(0, at - 1), at + 1).join(' ');
}
