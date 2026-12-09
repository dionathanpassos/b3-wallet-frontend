import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import AssetLogo from '../components/AssetLogo';
import { Alert, Pagination } from '@/components/ui';
import TypeBadge from '../components/TypeBadge';
import { assetService } from '../services/assetService';
import { useDebounce } from '@/hooks/useDebounce';
import { ASSET_TYPES, sectorLabel, subSectorLabel } from '../utils/assets';
import { parseApiError } from '@/utils/errors';

const PAGE_SIZES = [10, 20, 50];

export default function Assets() {
  // Filtros ficam na URL: ao voltar dos detalhes, a lista continua do mesmo jeito.
  const [params, setParams] = useSearchParams();
  const ticker = params.get('ticker') || '';
  const type = params.get('tipo') || '';
  const page = Math.max(0, Number(params.get('page')) || 0);
  const sizeParam = Number(params.get('size'));
  const size = PAGE_SIZES.includes(sizeParam) ? sizeParam : PAGE_SIZES[0];

  const [input, setInput] = useState(ticker);
  const debounced = useDebounce(input.trim(), 400);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  function update(patch) {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, val]) => {
      if (val === '' || val == null || (key === 'page' && val === 0) || (key === 'size' && val === PAGE_SIZES[0])) next.delete(key);
      else next.set(key, String(val));
    });
    setParams(next, { replace: true });
  }

  useEffect(() => {
    if (debounced !== ticker) update({ ticker: debounced, page: 0 });
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    assetService
      .list({ ticker, type, page, size }, controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setError(parseApiError(err).message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [ticker, type, page, size, reloadKey]);

  const items = data?.content ?? [];
  const isEmpty = !loading && !error && items.length === 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Filtrar por ticker"
            aria-label="Filtrar ativos por ticker"
            className="h-11 w-full rounded-lg border border-line bg-surface pl-10 pr-3.5 text-sm outline-none placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/25"
          />
        </div>
        <select
          value={type}
          onChange={(e) => update({ tipo: e.target.value, page: 0 })}
          aria-label="Filtrar por tipo de ativo"
          className="h-11 rounded-lg border border-line bg-surface px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/25 sm:w-48"
        >
          <option value="">Todos os tipos</option>
          {ASSET_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      {error && (
        <Alert>
          {error} <button onClick={() => setReloadKey((k) => k + 1)} className="font-semibold underline">Tentar novamente</button>
        </Alert>
      )}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        {isEmpty ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-text"><SearchX className="h-7 w-7" /></span>
            <h2 className="text-lg font-bold">Nenhum ativo encontrado</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">Tente outro ticker ou remova o filtro de tipo.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="px-5 py-3.5 font-medium">Ativo</th>
                  <th className="px-5 py-3.5 font-medium">Tipo</th>
                  <th className="hidden px-5 py-3.5 font-medium md:table-cell">Setor</th>
                  <th className="hidden px-5 py-3.5 font-medium lg:table-cell">Subsetor</th>
                </tr>
              </thead>
              <tbody className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
                {loading && items.length === 0 && [0, 1, 2, 3].map((i) => (
                  <tr key={i} className="border-b border-line last:border-0">
                    <td colSpan={4} className="px-5 py-4"><div className="h-10 animate-pulse rounded bg-soft" /></td>
                  </tr>
                ))}
                {items.map((asset) => (
                  <tr key={asset.ticker} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <AssetLogo asset={asset} />
                        <div className="min-w-0">
                          <Link to={`/ativos/${encodeURIComponent(asset.ticker)}`} className="font-bold text-brand-text hover:underline">{asset.ticker}</Link>
                          <p className="max-w-[16rem] truncate text-xs text-muted sm:max-w-md" title={asset.name}>{asset.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><TypeBadge type={asset.type} /></td>
                    <td className="hidden px-5 py-3.5 text-muted md:table-cell">{sectorLabel(asset.sector)}</td>
                    <td className="hidden px-5 py-3.5 text-muted lg:table-cell">{subSectorLabel(asset.subSector)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={page}
          totalPages={data?.totalPages ?? 0}
          totalElements={data?.totalElements ?? 0}
          pageSize={size}
          pageSizeOptions={PAGE_SIZES}
          singular="ativo"
          plural="ativos"
          onPageChange={(p) => update({ page: p })}
          onPageSizeChange={(n) => update({ size: n, page: 0 })}
        />
      </section>
    </div>
  );
}
