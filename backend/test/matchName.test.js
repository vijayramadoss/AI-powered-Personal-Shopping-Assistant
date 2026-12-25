import assert from 'node:assert/strict';
import test from 'node:test';
import { categories, products } from '../src/seed/catalogue.js';
import { closestNames, editDistance, matchByName, productMentioned } from '../src/utils/matchName.js';

const catalogue = products.map((product) => {
  const { name, slug, keywords } = categories.find((c) => c.slug === product.category);
  const all = [name, slug, ...keywords];
  return { ...product, categoryWords: [...all, ...all.map((w) => w.replace(/(es|s)$/i, ''))] };
});
const names = (query, list = catalogue, options) =>
  matchByName(query, list, options).map((p) => p.name);

test('counts edits, including swapped letters', () => {
  assert.equal(editDistance('tail', 'trail'), 1);
  assert.equal(editDistance('tial', 'tail'), 1);
});

test('understands typos, split words and extra category words', () => {
  assert.deepEqual(names('tempo tail'), ['Tempo Trail']);
  assert.deepEqual(names('tempo trail watch'), ['Tempo Trail']);
  assert.deepEqual(names('arvon code book'), ['Arvon CodeBook 14']);
  assert.deepEqual(names('the pinacle watch 3'), ['Pinnacle Watch 3']);
  assert.deepEqual(names('kestral air'), ['Kestrel Air 13']);
  assert.deepEqual(names('tempotrail'), ['Tempo Trail']);
});

test('does not guess when it could be several products', () => {
  assert.ok(names('tempo').length > 1);
});

test('a category word alone is not a product', () => {
  assert.deepEqual(names('laptop'), []);
  assert.deepEqual(names('iphone 15'), []);
});

test('inside a short list, the kind of product is enough', () => {
  const cart = catalogue.filter((p) => ['tempo-trail', 'lumo-a1'].includes(p.slug));
  assert.deepEqual(names('the watch', cart, { allowGeneric: true }), ['Tempo Trail']);
});

test('very poor spellings are only offered as choices', () => {
  assert.deepEqual(names('tmp trl'), []);
  assert.ok(closestNames('tmp trl', catalogue).some((p) => p.name === 'Tempo Trail'));
  assert.deepEqual(closestNames('something for my grandmother', catalogue), []);
});

test('finds a product name inside a question', () => {
  assert.equal(productMentioned('whats tempo tail', catalogue), 'tempo tail');
  assert.equal(productMentioned('is the kestral air 13 worth it', catalogue), 'kestral air 13');
  // Not in the store, but clearly a name.
  assert.equal(productMentioned('whats zorbo x9', catalogue), 'zorbo x9');
});

test('ordinary requests are not taken for names', () => {
  for (const message of ['show me something good', 'hi', 'what do you have', 'a 5g phone']) {
    assert.equal(productMentioned(message, catalogue), null, message);
  }
});
