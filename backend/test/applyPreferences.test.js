import assert from 'node:assert/strict';
import test from 'node:test';
import { applyPreferences } from '../src/services/applyPreferences.js';

const saved = {
  brands: ['Lenovo'],
  categories: ['laptops'],
  priorities: ['lightweight'],
  interests: ['study'],
  budgetMin: null,
  budgetMax: 60000,
};
const nothing = { usage: [], priorities: [] };

test('saved preferences fill what the request leaves out', () => {
  const { criteria, relaxed } = applyPreferences(nothing, saved);
  assert.deepEqual(criteria.usage, ['study']);
  assert.deepEqual(criteria.priorities, ['lightweight']);
  assert.deepEqual(criteria.savedBrands, ['Lenovo']);
  assert.deepEqual(criteria.savedCategories, ['laptops']);
  assert.equal(criteria.maxPrice, 60000);
  assert.equal(relaxed.maxPrice, undefined);
});

test('what the customer says wins', () => {
  const asked = { category: 'smartphones', maxPrice: 90000, brand: 'Samsung', usage: ['camera'], priorities: ['five_g'] };
  const { criteria, used } = applyPreferences(asked, saved);
  assert.deepEqual(criteria, asked);
  assert.equal(used.length, 0);
});

test('saved preferences can be ignored', () => {
  const { criteria } = applyPreferences({ ...nothing, ignoreSaved: true }, saved);
  assert.equal(criteria.maxPrice, undefined);
});
