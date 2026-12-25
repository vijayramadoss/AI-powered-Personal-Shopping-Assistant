import assert from 'node:assert/strict';
import test from 'node:test';
import { rankProducts } from '../src/services/rankingService.js';
import { products as samples } from '../src/seed/catalogue.js';

const catalogue = samples.map((p) => ({ ...p, category: { slug: p.category } }));
const inCategory = (slug) => catalogue.filter((p) => p.category.slug === slug);
const rank = (slug, criteria, filter = () => true) =>
  rankProducts(inCategory(slug).filter(filter), catalogue, criteria);

test('scores stay between 0 and 100 and are sorted', () => {
  const ranked = rank('laptops', { usage: ['programming'], priorities: ['lightweight'], maxPrice: 90000 });
  for (const item of ranked) {
    assert.ok(item.score >= 0 && item.score <= 100);
    assert.equal(item.score, Math.min(100, item.factors.reduce((s, f) => s + f.points, 0)));
  }
  assert.deepEqual(ranked.map((r) => r.score), ranked.map((r) => r.score).toSorted((a, b) => b - a));
});

test('a programming laptop beats a basic one for programming', () => {
  const ranked = rank('laptops', { usage: ['programming'], maxPrice: 60000 }, (p) => p.price <= 60000);
  assert.equal(ranked[0].product.slug, 'arvon-codebook-14');
});

test('gaming puts a dedicated graphics card first', () => {
  const [best] = rank('laptops', { usage: ['gaming'] });
  assert.match(best.product.specs.graphics, /RTX/);
});

test('a priority changes the order', () => {
  const ranked = rank('laptops', { priorities: ['lightweight'] });
  assert.ok(ranked[0].product.specs.weightKg <= 1.4);
  const heaviest = ranked.reduce((a, b) => (b.product.specs.weightKg > a.product.specs.weightKg ? b : a));
  assert.ok(ranked.indexOf(heaviest) >= ranked.length / 2);
});

test('only parts that apply are counted', () => {
  const [best] = rank('accessories', { usage: ['programming'] });
  assert.ok(!best.factors.some((f) => f.label === 'Specs for that use'));
});

test('a saved brand raises the score without hiding others', () => {
  const ranked = rank('laptops', { savedBrands: ['Kestrel'] });
  assert.equal(ranked[0].product.brand, 'Kestrel');
  assert.equal(ranked.length, inCategory('laptops').length);
});
