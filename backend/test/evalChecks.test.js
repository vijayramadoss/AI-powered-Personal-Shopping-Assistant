import assert from 'node:assert/strict';
import test from 'node:test';
import { checkChanges, checkProducts, madeUpNumbers, writtenText } from '../eval/checks.js';

test('finds numbers that were not in the data', () => {
  const given = 'under 60k {"priceRupees": 67490, "ramGb": 16}';
  assert.deepEqual(madeUpNumbers('₹67,490 is over ₹60,000 but has 16 GB', given), []);
  assert.deepEqual(madeUpNumbers('It lasts 12 hours', given), [12]);
});

test('reads only the words written for the customer', () => {
  const content = JSON.stringify({ reply: 'Good.', picks: [{ id: 'a-15', reason: 'Light.' }] });
  assert.equal(writtenText(content), 'Good. Light.');
});

test('checks products and cart changes', () => {
  const shown = [{ slug: 'a', category: 'accessories', price: 500 }];
  assert.equal(checkProducts({ category: 'laptops' }, shown).length, 1);
  assert.deepEqual(checkProducts({ only: ['a'], include: ['a'], maxPrice: 600 }, shown), []);
  assert.deepEqual(checkChanges([['add', 'a', 1]], [['add', 'a', 1]]), []);
  assert.equal(checkChanges([['add', 'a', 1]], []).length, 1);
});
