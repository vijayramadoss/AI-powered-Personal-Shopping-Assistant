import assert from 'node:assert/strict';
import test from 'node:test';
import { asksToAdd } from '../src/utils/asksToAdd.js';

test('tells a request to add from a request to choose', () => {
  assert.ok(asksToAdd('add 2 logitech mouse to my cart'));
  assert.ok(asksToAdd('please put the redmi a5 in the basket'));
  assert.ok(!asksToAdd('add a good laptop under 60k to my cart'));
  assert.ok(!asksToAdd('what is in my cart'));
});
