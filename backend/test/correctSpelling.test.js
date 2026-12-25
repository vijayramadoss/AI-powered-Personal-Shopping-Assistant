import assert from 'node:assert/strict';
import test from 'node:test';
import { correctSpelling } from '../src/utils/correctSpelling.js';

const words = ['Kestrel Air 13', 'ruzo l3', 'Headphones', 'Laptops', 'mouse'];

test('corrects misspelled words', () => {
  assert.equal(correctSpelling('kestral hedphones', words), 'kestrel headphones');
  assert.equal(correctSpelling('ruzoo l3', words), 'ruzo l3');
  assert.equal(correctSpelling('laptpos', words), 'laptops');
});

test('leaves correct words, starts of words, numbers and strangers alone', () => {
  assert.equal(correctSpelling('lapt 14 ruz', words), 'lapt 14 ruz');
  assert.equal(correctSpelling('refrigerator', words), 'refrigerator');
});
