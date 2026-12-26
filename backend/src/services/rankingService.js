import {
  MEASURES,
  PRIORITIES,
  RATING_PRIOR,
  USAGE_MEASURES,
  WEIGHTS,
} from '../config/ranking.js';

// Plain functions with no database or AI, so the scoring is easy to test.
// Every part is first worked out as a number from 0 to 1.

const LABELS = {
  match: 'Matches what you need',
  usage: 'Good for your use',
  specs: 'Specs for that use',
  priorities: 'What matters to you',
  rating: 'Customer ratings',
  budget: 'Price within budget',
  brand: 'A brand you prefer',
};

const clamp = (value) => Math.min(1, Math.max(0, value));
const average = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;
const slugOf = (product) => product.category.slug;

// Where a value sits between the lowest and highest in the same category.
function position(value, values, lowerIsBetter) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  if (high === low) return 1;
  const share = (value - low) / (high - low);
  return lowerIsBetter ? 1 - share : share;
}

// null means "this category has no such thing". A product with a blank value scores 0.
function measure(name, product, peers) {
  const { keys, grade, lowerIsBetter } = MEASURES[name];
  const key = keys.find((k) => peers.some((p) => p.specs?.[k] !== undefined));
  if (!key) return null;

  const value = product.specs?.[key];
  if (value === undefined || value === '') return 0;
  if (grade) return grade(value);
  if (typeof value === 'boolean') return value ? 1 : 0;

  const values = peers.map((p) => p.specs?.[key]).filter((v) => typeof v === 'number');
  return position(value, values, lowerIsBetter);
}

function cheapness(product, peers) {
  return position(product.price, peers.map((p) => p.price), true);
}

function parts(product, peers, criteria) {
  const { usage = [], priorities = [], maxPrice, savedBrands, similarity } = criteria;
  const result = {};

  const uses = usage.filter((tag) => tag !== 'budget');
  if (similarity) {
    result.match = similarity.get(product.slug) ?? 0;
  } else if (uses.length) {
    result.usage = uses.filter((tag) => product.usageTags.includes(tag)).length / uses.length;
  }

  const wanted = [...new Set(uses.flatMap((tag) => USAGE_MEASURES[tag] ?? []))];
  const specScores = wanted.map((name) => measure(name, product, peers)).filter((v) => v !== null);
  if (specScores.length) result.specs = average(specScores);

  const asked = usage.includes('budget') ? [...priorities, 'low_price'] : priorities;
  const priorityScores = [...new Set(asked)]
    .map((name) =>
      PRIORITIES[name].measure
        ? measure(PRIORITIES[name].measure, product, peers)
        : cheapness(product, peers)
    )
    .filter((v) => v !== null);
  if (priorityScores.length) result.priorities = average(priorityScores);

  const { rating, count, lowest, highest } = RATING_PRIOR;
  const adjusted =
    (product.rating * product.ratingCount + rating * count) / (product.ratingCount + count);
  result.rating = clamp((adjusted - lowest) / (highest - lowest));

  // Half marks for fitting at all, more the further under the limit.
  if (maxPrice) result.budget = product.price <= maxPrice ? 1 - product.price / maxPrice / 2 : 0;

  if (savedBrands?.length) result.brand = savedBrands.includes(product.brand) ? 1 : 0;

  return result;
}

function score(product, peers, criteria) {
  const scored = Object.entries(parts(product, peers, criteria));
  const totalWeight = scored.reduce((sum, [name]) => sum + WEIGHTS[name], 0);
  const factors = scored.map(([name, value]) => {
    const max = Math.round((WEIGHTS[name] / totalWeight) * 100);
    return { label: LABELS[name], points: Math.round(value * max), max };
  });
  const total = factors.reduce((sum, factor) => sum + factor.points, 0);
  return { product, factors, score: Math.min(100, total) };
}

// "catalogue" is every product in the categories concerned, so that a score does
// not change just because a filter removed some other product.
export function rankProducts(products, catalogue, criteria) {
  return products
    .map((product) => {
      const peers = catalogue.filter((p) => slugOf(p) === slugOf(product));
      return score(product, peers, criteria);
    })
    .sort((a, b) => b.score - a.score || b.product.ratingCount - a.product.ratingCount);
}
