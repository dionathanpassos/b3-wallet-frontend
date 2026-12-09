import { assetTypeLabel } from '../utils/assets';

const styles = {
  'Ações': 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  FIIs: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
};

export default function TypeBadge({ type }) {
  const label = assetTypeLabel(type);
  return (
    <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${styles[label] ?? 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300'}`}>
      {label}
    </span>
  );
}
