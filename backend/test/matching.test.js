import assert from 'node:assert/strict';
import test from 'node:test';
import { cheaperThan } from '../src/utils/cheaperThan.js';
import { cosine, spread } from '../src/utils/similarity.js';

test('compares embeddings', () => {
  assert.equal(cosine([1, 0], [2, 0]), 1);
  assert.equal(cosine([1, 0], [0, 3]), 0);
  const scores = spread(new Map([['a', 0.8], ['b', 0.6], ['c', 0.7]]));
  assert.equal(scores.get('a'), 1);
  assert.equal(scores.get('b'), 0);
});

test('cheaper means less than everything just shown', () => {
  const history = [
    { role: 'assistant', content: 'Here.\n[Products shown: A (id: a, ₹67,490); B (id: b, ₹74,765)]' },
  ];
  assert.equal(cheaperThan('somthing cheaper', history), 67490);
  assert.equal(cheaperThan('something lighter', history), null);
  assert.equal(cheaperThan('cheaper', []), null);
});
