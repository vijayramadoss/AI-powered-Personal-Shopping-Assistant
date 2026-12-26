// What kind of product a message asks for, read from the words themselves, so
// that a laptop search cannot turn into a list of accessories.

const KINDS = [
  { category: 'laptops', words: 'laptops?|notebooks?' },
  { category: 'smartphones', words: 'smartphones?|phones?|mobiles?' },
  { category: 'headphones', words: 'headphones?|headsets?|earphones?' },
  { category: 'headphones', type: 'earbuds', words: 'ear ?buds?' },
  { category: 'headphones', type: 'neckband', words: 'neck ?bands?' },
  { category: 'smartwatches', words: 'smart ?watch(es)?|watch(es)?' },
  { category: 'accessories', words: 'accessory|accessories' },
  { category: 'accessories', type: 'keyboard', words: 'keyboards?' },
  { category: 'accessories', type: 'mouse', words: 'mouse|mice' },
  { category: 'accessories', type: 'charger', words: 'chargers?' },
  { category: 'accessories', type: 'power bank', words: 'power ?banks?' },
  { category: 'accessories', type: 'hub', words: 'hubs?' },
  { category: 'accessories', type: 'sleeve', words: 'sleeves?' },
  { category: 'accessories', type: 'storage', words: '(external|portable) (ssd|storage|drive|hard disk)' },
];

// "with a good keyboard" and "for my laptop" describe the thing wanted; they are
// not the thing itself.
// "keep my phone charged" is about something they own already.
const DESCRIBES =
  /\b(with|having)\s+(\w+\s+){0,2}$|\bfor\s+(this|the)\s+(\w+\s+)?$|\b(my|your|his|her|their|our)\s+(\w+\s+)?$/;

// Returns { category, type } when one kind is clearly meant, otherwise null.
export function productKind(message) {
  const text = message.toLowerCase().replace(/-/g, ' ');
  const found = KINDS.flatMap((kind) =>
    [...text.matchAll(new RegExp(`\\b(${kind.words})\\b`, 'g'))].map((match) => ({
      ...kind,
      start: match.index,
      end: match.index + match[0].length,
    }))
  ).sort((a, b) => a.start - b.start);

  // In "laptop sleeve" the last word is the product.
  const heads = found.filter((item, i) => found[i + 1]?.start !== item.end + 1);
  const wanted = heads.filter((item) => !DESCRIBES.test(text.slice(0, item.start)));
  const list = wanted;

  if (!list.length || new Set(list.map((item) => item.category)).size > 1) return null;
  const typed = list.find((item) => item.type);
  return { category: list[0].category, type: typed?.type };
}
