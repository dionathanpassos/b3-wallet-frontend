export function StatusBadge({ active }) {
  return (
    <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
      active
        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
        : 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300'
    }`}>
      {active ? 'Ativa' : 'Inativa'}
    </span>
  );
}
