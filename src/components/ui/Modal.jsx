import { useEffect } from 'react';
import { X } from 'lucide-react';

const modalWidths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg' };

export function Modal({ open, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    const prev = document.body.style.overflow;
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-slate-950/55" onClick={onClose} />
      <div className="pointer-events-none relative flex min-h-full items-end justify-center sm:items-center sm:p-4">
        <div className={`pointer-events-auto relative w-full ${modalWidths[size]} rounded-t-2xl border border-line bg-surface p-6 shadow-xl sm:rounded-2xl`}>
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold">{title}</h2>
            <button onClick={onClose} aria-label="Fechar" className="rounded-lg p-1.5 text-muted hover:bg-soft hover:text-ink">
              <X className="h-5 w-5" />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
