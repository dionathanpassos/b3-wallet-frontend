export function Alert({ type = 'error', children }) {
  const styles = type === 'error'
    ? 'border-danger/30 bg-danger/10 text-danger'
    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-3.5 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}
