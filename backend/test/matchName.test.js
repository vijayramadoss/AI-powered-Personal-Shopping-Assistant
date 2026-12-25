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
  assert.deepEqual(names('amazfit t rex'), ['Amazfit T-Rex 3']);
  assert.deepEqual(names('amazfit trex watch'), ['Amazfit T-Rex 3']);
  assert.deepEqual(names('mac book air'), ['Apple MacBook Air 13 M4']);
  assert.deepEqual(names('the samsng galaxy watch 8'), ['Samsung Galaxy Watch8']);
  assert.deepEqual(names('lenvo ideapad'), ['Lenovo IdeaPad Slim 3']);
  assert.deepEqual(names('airpod pro'), ['Apple AirPods Pro 3']);
});

test('does not guess when it could be several products', () => {
  assert.ok(names('samsung galaxy').length > 1);
});

test('a category word alone is not a product', () => {
  assert.deepEqual(names('laptop'), []);
  assert.deepEqual(names('iphone 15'), []);
});

test('inside a short list, the kind of product is enough', () => {
  const cart = catalogue.filter((p) => ['amazfit-t-rex-3', 'redmi-a5'].includes(p.slug));
  assert.deepEqual(names('the watch', cart, { allowGeneric: true }), ['Amazfit T-Rex 3']);
});

test('very poor spellings are only offered as choices', () => {
  assert.deepEqual(names('amazft trx'), []);
  assert.ok(closestNames('amazft trx', catalogue).some((p) => p.name === 'Amazfit T-Rex 3'));
  assert.deepEqual(closestNames('something for my grandmother', catalogue), []);
});

test('finds a product name inside a question', () => {
  assert.equal(productMentioned('whats iphon 17', catalogue), 'iphon 17');
  assert.equal(productMentioned('is the vivobok 15 worth it', catalogue), 'vivobok 15');
  // Not in the store, but clearly a name.
  assert.equal(productMentioned('whats zorbo x9', catalogue), 'zorbo x9');
});

test('ordinary requests are not taken for names', () => {
  for (const message of ['show me something good', 'hi', 'what do you have', 'a 5g phone']) {
    assert.equal(productMentioned(message, catalogue), null, message);
  }
});
