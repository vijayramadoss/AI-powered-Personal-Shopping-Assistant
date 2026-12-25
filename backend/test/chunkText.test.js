import assert from 'node:assert/strict';
import test from 'node:test';
import { chunkText } from '../src/utils/chunkText.js';

test('short text stays whole', () => {
  assert.deepEqual(chunkText('One sentence.  Another one.'), ['One sentence. Another one.']);
});

test('long text is split at sentences, with one sentence of overlap', () => {
  const text = 'Alpha is first. Beta is second. Gamma is third. Delta is fourth.';
  assert.deepEqual(chunkText(text, 35), [
    'Alpha is first. Beta is second.',
    'Beta is second. Gamma is third.',
    'Gamma is third. Delta is fourth.',
  ]);
});
