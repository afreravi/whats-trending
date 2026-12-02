import test from 'node:test';
import assert from 'node:assert/strict';
import { formatNumber, safeDecode } from '../src/util.js';

test('formatNumber compacts thousands, millions and billions', () => {
  assert.equal(formatNumber(950), '950');
  assert.equal(formatNumber(1500), '1.5K');
  assert.equal(formatNumber(2_000_000), '2M');
  assert.equal(formatNumber(3_400_000_000), '3.4B');
});

test('safeDecode does not throw on malformed input', () => {
  assert.equal(safeDecode('Espa%C3%B1a'), 'España');
  assert.equal(safeDecode('100%_bad'), '100%_bad');
});
