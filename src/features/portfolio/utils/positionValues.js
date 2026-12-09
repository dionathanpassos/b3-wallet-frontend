import { formatCurrency, formatNumber, formatPercent } from '../../../utils/format.js';

const hasValue = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));

export function formatPositionAmount(value) {
  return hasValue(value) ? formatCurrency(Number(value)) : '—';
}

export function formatPositionQuantity(value) {
  return hasValue(value) ? formatNumber(Number(value)) : '—';
}

export function formatPositionCurrency(value) {
  if (!hasValue(value)) return '—';
  const amount = Number(value);
  const formatted = formatCurrency(Math.abs(amount));
  return amount > 0 ? `+${formatted}` : amount < 0 ? `-${formatted}` : formatted;
}

export function formatPositionPercent(value) {
  return hasValue(value) ? formatPercent(Number(value), { sign: true }) : '—';
}

export function positionSignalClass(value) {
  if (!hasValue(value) || Number(value) === 0) return 'text-muted';
  return Number(value) < 0 ? 'text-danger' : 'text-emerald-700 dark:text-emerald-300';
}
