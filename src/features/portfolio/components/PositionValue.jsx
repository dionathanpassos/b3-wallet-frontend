import { formatPositionCurrency, formatPositionPercent, positionSignalClass } from '../utils/positionValues';

export default function PositionValue({ value, type = 'currency', colorBySignal = false }) {
  const formatted = type === 'percent' ? formatPositionPercent(value) : formatPositionCurrency(value);
  return <span className={colorBySignal ? positionSignalClass(value) : undefined}>{formatted}</span>;
}
