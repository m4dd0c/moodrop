import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Entitlements, Feature } from '../entitlements';

test('v1: every feature is enabled', () => {
  for (const f of ['search', 'multiBoard', 'schedules', 'editing'] as Feature[]) assert.equal(Entitlements.canUse(f), true);
});
