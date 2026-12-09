import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import AssetLogo from './AssetLogo';
import TypeBadge from './TypeBadge';
import { assetService } from '../services/assetService';
import { useDebounce } from '@/hooks/useDebounce';
import { sectorLabel } from '../utils/assets';

/**
 * Campo de busca de ativos com sugestões.
 *  - onSelect(asset): chamado ao escolher uma sugestão (clique ou Enter)
 *  - onTextChange(text): chamado a cada digitação (útil para limpar a seleção em formulários)
 *  - clearOnSelect: limpa o campo após escolher (busca global). Em formulários, deixe false.
 *  - type: restringe a busca a um tipo (STOCK / FIIs)
 */
export default function AssetSearch({
  onSelect,
  onTextChange,
  type,
  clearOnSelect = false,
  placeholder = 'Buscar ativo (ex.: PETR4)',
  className = '',
  dropdownClassName = '',
  label = 'Buscar ativo',
  autoFocus = false,
  invalid = false,
}) {
  const listId = useId();
  const wrapRef = useRef(null);
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);

  const trimmed = value.trim();
  const debounced = useDebounce(trimmed, 300);
  const enabled = debounced.length >= 2;

  useEffect(() => {
    if (!enabled) {
      setResults([]);
      setLoading(false);
      setFailed(false);
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    assetService
      .list({ ticker: debounced.toUpperCase(), type, size: 8 }, controller.signal)
      .then((page) => { setResults(page.content ?? []); setActive(-1); })
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setFailed(true);
        setResults([]);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [debounced, type, enabled]);

  useEffect(() => {
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  function choose(asset) {
    onSelect?.(asset);
    setOpen(false);
    setActive(-1);
    setValue(clearOnSelect ? '' : asset.ticker);
  }

  function onChange(e) {
    const next = e.target.value.toUpperCase();
    setValue(next);
    setOpen(true);
    onTextChange?.(next);
  }

  function clear() {
    setValue('');
    setResults([]);
    setOpen(false);
    onTextChange?.('');
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && open && active >= 0 && results[active]) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  const showPanel = open && trimmed.length >= 2;
  const settled = enabled && debounced === trimmed && !loading;

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        role="combobox"
        aria-label={label}
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={onChange}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={`h-11 w-full rounded-lg border bg-surface pl-10 pr-10 text-sm outline-none placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/25 ${invalid ? 'border-danger' : 'border-line'}`}
      />
      <div className="absolute inset-y-0 right-1.5 flex items-center">
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted" aria-hidden="true" />
        ) : value ? (
          <button type="button" onClick={clear} aria-label="Limpar busca" className="rounded-md p-1.5 text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {showPanel && (
        <div className={`absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-xl ${dropdownClassName}`}>
          <ul id={listId} role="listbox" aria-label="Ativos encontrados" className="max-h-96 overflow-y-auto">
            {results.map((asset, i) => (
              <li
                key={asset.ticker}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => { e.preventDefault(); choose(asset); }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 border-b border-line px-4 py-3 last:border-0 ${i === active ? 'bg-soft' : ''}`}
              >
                <AssetLogo asset={asset} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">
                    <span className="font-bold text-brand-text">{asset.ticker}</span>
                    <span className="text-muted"> — </span>
                    <span className="font-semibold">{asset.name}</span>
                  </p>
                  <p className="truncate text-xs text-muted">{sectorLabel(asset.sector ?? asset.subSector, asset.exchange || '')}</p>
                </div>
                <TypeBadge type={asset.type} />
              </li>
            ))}
          </ul>
          {failed && <p className="px-4 py-4 text-sm text-danger" role="alert">Não foi possível buscar os ativos. Tente novamente.</p>}
          {settled && !failed && results.length === 0 && <p className="px-4 py-4 text-sm text-muted">Nenhum ativo encontrado para “{trimmed}”.</p>}
          {!settled && !failed && results.length === 0 && <p className="px-4 py-4 text-sm text-muted">Buscando…</p>}
        </div>
      )}
    </div>
  );
}
