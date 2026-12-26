// How one answer is marked. Plain functions, so they can be tested.

const TEXT_KEYS = ['reply', 'reason', 'answer', 'summary', 'bestFor', 'drawback'];

// "₹60,000", "60000" and "60k" are the same number.
export function numbersIn(text) {
  const found = String(text).matchAll(/(\d[\d,]*(?:\.\d+)?)(\s?(k|lakh)\b)?/gi);
  return [...found].map(([, digits, , unit]) => {
    const scale = unit ? (unit.toLowerCase() === 'k' ? 1000 : 100000) : 1;
    return Number(digits.replaceAll(',', '')) * scale;
  });
}

// The words the model wrote for the customer, without ids and source numbers.
export function writtenText(content) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    return content;
  }
  const words = [];
  const walk = (value, key) => {
    if (typeof value === 'string') {
      if (TEXT_KEYS.includes(key)) words.push(value);
    } else if (value && typeof value === 'object') {
      for (const [name, child] of Object.entries(value)) walk(child, name);
    }
  };
  walk(data);
  return words.join(' ');
}

// Numbers in the model's words that appear nowhere in what it was given.
export function madeUpNumbers(written, given) {
  const known = new Set(numbersIn(given));
  return [...new Set(numbersIn(written).filter((n) => !known.has(n)))];
}

export function checkTool(expected, used) {
  return [expected].flat().includes(used);
}

// "shown" is a list of { slug, category, price }. Returns what is wrong.
export function checkProducts(rule, shown) {
  const problems = [];
  if (!shown.length) return ['no product shown'];
  for (const p of shown) {
    if (rule.category && p.category !== rule.category) problems.push(`${p.slug} is not in ${rule.category}`);
    if (rule.maxPrice && p.price > rule.maxPrice) problems.push(`${p.slug} costs ${p.price}`);
    if (rule.only && !rule.only.includes(p.slug)) problems.push(`${p.slug} should not be there`);
  }
  if (rule.top && !rule.top.includes(shown[0].slug)) problems.push(`${shown[0].slug} should not be first`);
  for (const slug of rule.include ?? []) {
    if (!shown.some((p) => p.slug === slug)) problems.push(`${slug} is missing`);
  }
  return problems;
}

export function checkChanges(expected, actual) {
  const line = (change) => change.join(' ');
  const want = expected.map(line).sort().join(', ');
  const got = actual.map(line).sort().join(', ');
  return want === got ? [] : [`cart change was "${got || 'nothing'}", wanted "${want}"`];
}
