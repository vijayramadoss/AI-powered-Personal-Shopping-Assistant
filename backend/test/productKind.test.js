import assert from 'node:assert/strict';
import test from 'node:test';
import { productKind } from '../src/utils/productKind.js';

const kind = (text) => {
  const found = productKind(text);
  return found && [found.category, found.type].filter(Boolean).join(':');
};

test('reads the kind of product asked for', () => {
  assert.equal(kind('a laptop under 75k suitable for programming'), 'laptops');
  assert.equal(kind('I am looking for a laptop with a good keyboard'), 'laptops');
  assert.equal(kind('a phone with a fast charger'), 'smartphones');
  assert.equal(kind('laptop sleeve'), 'accessories:sleeve');
  assert.equal(kind('a mouse for my laptop'), 'accessories:mouse');
  assert.equal(kind('wireless ear-buds for my phone'), 'headphones:earbuds');
  assert.equal(kind('headphones for travel'), 'headphones');
  assert.equal(kind('smart watch for running'), 'smartwatches');
  assert.equal(kind('something for programming'), null);
  assert.equal(kind('something to keep my phone charged'), null);
  assert.equal(kind('a phone and a laptop'), null);
});
