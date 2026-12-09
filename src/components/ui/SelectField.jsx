import { useId } from 'react';

export function SelectField({ label, error, className = '', children, ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <select
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-msg` : undefined}
        className={`h-11 w-full rounded-lg border bg-surface px-3.5 text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/25 ${error ? 'border-danger' : 'border-line'}`}
        {...props}
      >
        {children}
      </select>
      {error && <p id={`${id}-msg`} className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}
