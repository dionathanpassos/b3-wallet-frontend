import { forwardRef, useId } from 'react';

export const Field = forwardRef(function Field({ label, error, hint, trailing, tinted = false, className = '', ...props }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-msg` : hint ? `${id}-msg` : undefined}
          className={`h-11 w-full rounded-lg border ${tinted ? 'bg-soft/60' : 'bg-surface'} px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/25 ${trailing ? 'pr-11' : ''} ${error ? 'border-danger' : 'border-line'}`}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {(error || hint) && (
        <p id={`${id}-msg`} className={`mt-1.5 text-xs ${error ? 'text-danger' : 'text-muted'}`}>{error || hint}</p>
      )}
    </div>
  );
});
