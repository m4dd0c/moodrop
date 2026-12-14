import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampInterval, describeInterval, formatRemaining, MAX_INTERVAL_MIN, MIN_INTERVAL_MIN } from '../state/interval';

test('clamps to the 15 min .. 7 day range', () => {
  assert.equal(clampInterval(1), MIN_INTERVAL_MIN);
  assert.equal(clampInterval(14.4), MIN_INTERVAL_MIN);
  assert.equal(clampInterval(10_000_000), MAX_INTERVAL_MIN);
  assert.equal(clampInterval(90), 90);
});
test('rounds fractional minutes', () => assert.equal(clampInterval(59.6), 60));
test('non-finite falls back to the 6h default', () => {
  assert.equal(clampInterval(NaN), 360);
  assert.equal(clampInterval(Infinity), 360);
});
test('describes intervals naturally', () => {
  assert.equal(describeInterval(15), '15 min');
  assert.equal(describeInterval(60), '1 hour');
  assert.equal(describeInterval(360), '6 hours');
  assert.equal(describeInterval(90), '1h 30m');
  assert.equal(describeInterval(1440), '1 day');
  assert.equal(describeInterval(2880), '2 days');
});
test('formats remaining time', () => {
  assert.equal(formatRemaining(0), '0m');
  assert.equal(formatRemaining(-5000), '0m');
  assert.equal(formatRemaining((3 * 60 + 12) * 60_000), '3h 12m');
  assert.equal(formatRemaining(40 * 60_000), '40m');
});
