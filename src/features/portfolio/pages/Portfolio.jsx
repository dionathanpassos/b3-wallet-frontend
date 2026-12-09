import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpDown, Briefcase } from 'lucide-react';
import { ASSET_TYPES, AssetLogo, TypeBadge } from '@/features/assets';
import { Alert, Pagination } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { accountService } from '@/features/accounts';
import { positionService } from '../services/positionService';
import { formatPositionAmount, formatPositionQuantity } from '../utils/positionValues';
import { parseApiError } from '@/utils/errors';
import PositionValue from '../components/PositionValue';

const PAGE_SIZES = [10, 20, 50];
const inputCls = 'h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/25';
const SORT_FIELDS = { ticker: 'asset.ticker', account: 'account.name' };

function SortHeader({ label, field, sort, onSort }) {
  const [current, dir] = (sort || '').split(',');
  const active = current === field;
  const Icon = !active ? ArrowUpDown : dir === 'desc' ? ArrowDown : ArrowUp;
  return (
    <button onClick={() => onSort(field)} className="inline-flex items-center gap-1.5 hover:text-ink" aria-label={`Ordenar por ${label}`}>
      {label} <Icon className={`h-4 w-4 ${active ? 'text-brand-text' : ''}`} />
    </button>
  );
}

export default function Portfolio() {
  const [params, setParams] = useSearchParams();
  const type = params.get('tipo') || '';
  const accountId = params.get('conta') || '';
  const sort = params.get('sort') || '';
  const page = Math.max(0, Number(params.get('page')) || 0);
  const sizeParam = Number(params.get('size'));
  const size = PAGE_SIZES.includes(sizeParam) ? sizeParam : PAGE_SIZES[0];

  const accounts = useAsync(accountService.listAll).data ?? [];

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

  // Clicar no mesmo cabeçalho alterna asc/desc; em outro, começa em asc.
  function toggleSort(field) {
    const [current, dir] = sort.split(',');
    update({ sort: `${field},${current === field && dir === 'asc' ? 'desc' : 'asc'}`, page: 0 });
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    positionService
      .list({ type, accountId, page, size, sort }, controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setError(parseApiError(err).message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [type, accountId, sort, page, size, reloadKey]);

  const items = data?.content ?? [];
  const isEmpty = !loading && !error && items.length === 0;
  const hasFilters = !!(type || accountId);
  const ariaSort = (field) => {
    const [current, dir] = sort.split(',');
    return current === field ? (dir === 'desc' ? 'descending' : 'ascending') : 'none';
  };
  const rows = useMemo(() => items, [items]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <select value={accountId} onChange={(e) => update({ conta: e.target.value, page: 0 })} aria-label="Filtrar por corretora" className={`${inputCls} sm:w-56`}>
          <option value="">Todas as corretoras</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select value={type} onChange={(e) => update({ tipo: e.target.value, page: 0 })} aria-label="Filtrar por tipo de ativo" className={`${inputCls} sm:w-48`}>
          <option value="">Todos os tipos</option>
          {ASSET_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        {hasFilters && (
          <button onClick={() => update({ tipo: '', conta: '', page: 0 })} className="text-left text-sm font-semibold text-brand-text hover:underline sm:self-center">Limpar filtros</button>
        )}
      </div>

      {error && (
        <Alert>
          {error} <button onClick={() => setReloadKey((k) => k + 1)} className="font-semibold underline">Tentar novamente</button>
        </Alert>
      )}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        {isEmpty ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-text"><Briefcase className="h-7 w-7" /></span>
            <h2 className="text-lg font-bold">{hasFilters ? 'Nenhuma posição encontrada' : 'Sua carteira está vazia'}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {hasFilters ? 'Ajuste ou limpe os filtros para ver mais resultados.' : 'Registre uma compra em Transações para ver seus ativos aqui.'}
            </p>
            {!hasFilters && <Link to="/transacoes" className="mt-5 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand/90">Ir para transações</Link>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="px-5 py-3.5 font-medium" aria-sort={ariaSort(SORT_FIELDS.ticker)}>
                    <SortHeader label="Ativo" field={SORT_FIELDS.ticker} sort={sort} onSort={toggleSort} />
                  </th>
                  <th className="whitespace-nowrap px-5 py-3.5 font-medium" aria-sort={ariaSort(SORT_FIELDS.account)}>
                    <SortHeader label="Corretora" field={SORT_FIELDS.account} sort={sort} onSort={toggleSort} />
                  </th>
                  <th className="px-5 py-3.5 text-right font-medium">Quantidade</th>
                  <th className="whitespace-nowrap px-5 py-3.5 text-right font-medium">Preço médio</th>
                  <th className="whitespace-nowrap px-5 py-3.5 text-right font-medium">Preço atual</th>
                  <th className="px-5 py-3.5 text-right font-medium">Total investido</th>
                  <th className="whitespace-nowrap px-5 py-3.5 text-right font-medium">Valor de mercado</th>
                  <th className="px-5 py-3.5 text-right font-medium">Resultado</th>
                  <th className="px-5 py-3.5 text-right font-medium">Rentabilidade</th>
                </tr>
              </thead>
              <tbody className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
                {loading && rows.length === 0 && [0, 1, 2, 3].map((i) => (
                  <tr key={i} className="border-b border-line last:border-0">
                    <td colSpan={9} className="px-5 py-4"><div className="h-10 animate-pulse rounded bg-soft" /></td>
                  </tr>
                ))}
                {rows.map((p) => (
                  <tr key={p.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <AssetLogo asset={{ ticker: p.ticker, logoUrl: p.logoUrl }} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link to={`/ativos/${encodeURIComponent(p.ticker)}`} className="font-bold text-brand-text hover:underline">{p.ticker}</Link>
                            {p.assetType && <TypeBadge type={p.assetType} />}
                          </div>
                          {p.assetName
                            ? <p className="max-w-[14rem] truncate text-xs text-muted sm:max-w-xs" title={p.assetName}>{p.assetName}</p>
                            : <p className="text-xs text-muted sm:hidden">{p.accountName}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-muted">{p.accountName || '—'}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{formatPositionQuantity(p.quantity)}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums">{formatPositionAmount(p.averagePrice)}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums">{formatPositionAmount(p.price)}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums">{formatPositionAmount(p.totalInvested)}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums"><PositionValue value={p.totalMarketValue} /></td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums"><PositionValue value={p.totalProfit} colorBySignal /></td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums"><PositionValue value={p.profitability} type="percent" colorBySignal /></td>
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
          singular="posição"
          plural="posições"
          onPageChange={(p) => update({ page: p })}
          onPageSizeChange={(n) => update({ size: n, page: 0 })}
        />
      </section>
    </div>
  );
}
