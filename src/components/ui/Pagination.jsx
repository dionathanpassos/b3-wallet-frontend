import { ChevronLeft, ChevronRight } from 'lucide-react';

// Gera até 7 posições: 1 2 3 4 5 … 33 | 1 … 14 15 16 … 33 | 1 … 29 30 31 32 33
function pageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  let start = Math.max(1, current - 1);
  let end = Math.min(total - 2, current + 1);
  if (current <= 3) { start = 1; end = 4; }
  if (current >= total - 4) { start = total - 5; end = total - 2; }

  const items = [0];
  if (start > 1) items.push('gap-start');
  for (let i = start; i <= end; i += 1) items.push(i);
  if (end < total - 2) items.push('gap-end');
  items.push(total - 1);
  return items;
}

const navBtn = 'flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition-colors';

export default function Pagination({
  page,
  totalPages,
  totalElements,
  pageSize,
  pageSizeOptions = [10, 20, 50],
  singular,
  plural,
  onPageChange,
  onPageSizeChange,
}) {
  if (!totalPages) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-line px-5 py-3 text-sm text-muted md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <label className="flex items-center gap-2">
          Itens por página
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-9 rounded-lg border border-line bg-surface px-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
          >
            {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <span>{totalElements.toLocaleString('pt-BR')} {totalElements === 1 ? singular : plural}</span>
      </div>

      <nav aria-label="Paginação" className="flex flex-wrap items-center gap-1">
        <button disabled={page === 0} onClick={() => onPageChange(page - 1)} aria-label="Página anterior" className={`${navBtn} border border-line hover:bg-soft disabled:opacity-40`}>
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pageItems(page, totalPages).map((item) =>
          typeof item === 'string' ? (
            <span key={item} aria-hidden="true" className="flex h-9 w-6 items-center justify-center">…</span>
          ) : (
            <button
              key={item}
              onClick={() => onPageChange(item)}
              aria-label={`Página ${item + 1}`}
              aria-current={item === page ? 'page' : undefined}
              className={`${navBtn} tabular-nums ${item === page ? 'bg-brand text-white' : 'text-ink hover:bg-soft'}`}
            >
              {item + 1}
            </button>
          )
        )}

        <button disabled={page + 1 >= totalPages} onClick={() => onPageChange(page + 1)} aria-label="Próxima página" className={`${navBtn} border border-line hover:bg-soft disabled:opacity-40`}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
