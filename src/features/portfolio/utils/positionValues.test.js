import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPositionAmount, formatPositionCurrency, formatPositionPercent, formatPositionQuantity, positionSignalClass } from './positionValues.js';

test('formats positive, negative, zero and absent currency values with readable signs', () => {
  assert.equal(formatPositionCurrency(3.4), '+R$ 3,40');
  assert.equal(formatPositionCurrency(-355.68), '-R$ 355,68');
  assert.equal(formatPositionCurrency(0), 'R$ 0,00');
  assert.equal(formatPositionCurrency(undefined), '—');
  assert.equal(formatPositionCurrency(null), '—');
});

test('formats percentages as API percentage values and preserves absence', () => {
  assert.equal(formatPositionPercent(2.43), '+2,43%');
  assert.equal(formatPositionPercent(-34.04), '-34,04%');
  assert.equal(formatPositionPercent(0), '0,00%');
  assert.equal(formatPositionPercent(null), '—');
});

test('formats ordinary position amounts and quantities without turning missing values into zero', () => {
  assert.equal(formatPositionAmount(0), 'R$ 0,00');
  assert.equal(formatPositionAmount(undefined), '—');
  assert.equal(formatPositionQuantity(0), '0');
  assert.equal(formatPositionQuantity(null), '—');
});

test('uses muted, danger and emerald signal classes independently per value', () => {
  assert.equal(positionSignalClass(0), 'text-muted');
  assert.equal(positionSignalClass(undefined), 'text-muted');
  assert.equal(positionSignalClass(-0.01), 'text-danger');
  assert.equal(positionSignalClass(0.01), 'text-emerald-700 dark:text-emerald-300');
});
