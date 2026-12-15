import { useEffect, useId, useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

/** Inline filters on wide screens and an apply/discard bottom sheet on phones. */
export default function ResponsiveFilterPanel({
  values,
  activeCount,
  summary,
  renderFields,
  onDesktopChange,
  onApply,
  onClearApplied,
  emptyValues,
  validate,
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(values);
  const titleId = useId();
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const dialogRef = useRef(null);

  function openSheet() {
    setDraft(values);
    setOpen(true);
  }

  function closeSheet() {
    setOpen(false);
    setDraft(values);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeSheet();
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]')];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  function changeDraft(patch) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function apply() {
    if (validate?.(draft)) return;
    const applied = onApply(draft);
    if (applied !== false) setOpen(false);
  }

  return (
    <>
      <section className="hidden rounded-2xl border border-line bg-surface p-4 sm:p-5 lg:block" aria-label="Filtros">
        {renderFields(values, onDesktopChange, 'desktop')}
        {validate?.(values) && <p role="alert" className="mt-3 text-xs text-danger">A data inicial deve ser anterior ou igual à data final.</p>}
        {activeCount > 0 && <button type="button" onClick={onClearApplied} className="mt-3 text-sm font-semibold text-brand-text hover:underline">Limpar filtros</button>}
      </section>

      <div className="lg:hidden">
        <button
          ref={triggerRef}
          type="button"
          onClick={openSheet}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={titleId}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <SlidersHorizontal className="h-4 w-4 text-brand-text" aria-hidden="true" />
          Filtros{activeCount > 0 ? ` · ${activeCount}` : ''}
        </button>
        {activeCount > 0 && (
          <div className="mt-2 flex items-start justify-between gap-3 text-xs text-muted">
            <p className="min-w-0 leading-5">{summary}</p>
            <button type="button" onClick={onClearApplied} className="shrink-0 rounded font-semibold text-brand-text underline underline-offset-2">Limpar</button>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
          <button type="button" aria-label="Fechar filtros" className="absolute inset-0 h-full w-full bg-slate-950/55" onClick={closeSheet} />
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-x-0 bottom-0 flex max-h-[min(88dvh,720px)] flex-col rounded-t-2xl border border-line bg-surface shadow-2xl"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <header className="flex min-h-16 items-center justify-between border-b border-line px-5">
              <h2 id={titleId} className="text-lg font-bold text-ink">Filtros</h2>
              <button ref={closeRef} type="button" onClick={closeSheet} aria-label="Fechar filtros" className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {renderFields(draft, changeDraft, 'mobile')}
              {validate?.(draft) && <p role="alert" className="mt-3 text-xs text-danger">A data inicial deve ser anterior ou igual à data final.</p>}
            </div>
            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-surface px-5 py-3">
              <button type="button" onClick={() => setDraft(emptyValues)} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-brand-text hover:bg-soft focus-visible:outline-2 focus-visible:outline-brand">Limpar</button>
              <button type="button" onClick={apply} disabled={validate?.(draft)} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Aplicar</button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
