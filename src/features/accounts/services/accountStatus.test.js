import test from 'node:test';
import assert from 'node:assert/strict';
import { isAccountActive } from './accountStatus.js';

test('interprets the API ACTIVE and INACTIVE status values', () => {
  assert.equal(isAccountActive({ status: 'ACTIVE' }), true);
  assert.equal(isAccountActive({ status: 'INACTIVE' }), false);
  assert.equal(isAccountActive({ status: 'inactive' }), false);
});

test('supports the existing boolean status fields when enum status is absent', () => {
  assert.equal(isAccountActive({ active: false }), false);
  assert.equal(isAccountActive({ isActive: false }), false);
  assert.equal(isAccountActive({}), true);
});
