import { transactionTypeLabel } from '../utils/transactions';

export default function TransactionTypeBadge({ type }) {
  const buying = type === 'BUYING';
  return (
    <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
      buying
        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
        : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300'
    }`}>
      {transactionTypeLabel(type)}
    </span>
  );
}
