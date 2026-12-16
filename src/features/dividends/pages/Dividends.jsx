import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Coins, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Alert, Button, Modal, Pagination } from '@/components/ui';
import { AssetLogo, AssetSearch } from '@/features/assets';
import { accountService } from '@/features/accounts';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format';
import { parseApiError } from '@/utils/errors';
import DividendFormModal from '../components/DividendFormModal';
import { dividendService } from '../services/dividendService';
import ResponsiveFilterPanel from '@/components/ui/ResponsiveFilterPanel';

const PAGE_SIZES = [10, 20, 50];
const dividendTypeLabels = { JCP: 'JCP', DIVIDEND: 'Dividendo', YIELD: 'Rendimento' };
const inputCls = 'h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/25';

function Filter({ label, children }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>{children}</label>;
}

function DividendTypeBadge({ type }) {
  return <span className="inline-flex whitespace-nowrap rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">{dividendTypeLabels[type] ?? type ?? '—'}</span>;
}

function DividendTableHead() {
  return (
    <thead>
      <tr className="border-b border-line text-muted">
        <th scope="col" className="px-4 py-3.5 font-medium sm:px-5">Ativo</th>
        <th scope="col" className="whitespace-nowrap px-4 py-3.5 font-medium sm:px-5">Data de pagamento</th>
        <th scope="col" className="hidden px-5 py-3.5 font-medium md:table-cell">Corretora</th>
        <th scope="col" className="px-4 py-3.5 font-medium sm:px-5">Tipo</th>
        <th scope="col" className="hidden px-5 py-3.5 text-right font-medium sm:table-cell">Quantidade</th>
        <th scope="col" className="hidden px-5 py-3.5 text-right font-medium xl:table-cell">Valor unitário</th>
        <th scope="col" className="px-4 py-3.5 text-right font-medium sm:px-5">Total</th>
        <th scope="col" className="px-4 py-3.5"><span className="sr-only">Ações</span></th>
      </tr>
    </thead>
  );
}

function getAsset(dividend) {
  const ticker = dividend.ticker ?? dividend.assetTicker ?? dividend.asset?.ticker;
  return {
    ticker,
    name: dividend.assetName ?? dividend.asset?.name,
    type: dividend.assetType ?? dividend.asset?.type,
    logo: { ticker: ticker ?? '?', logoUrl: dividend.logoUrl ?? dividend.asset?.logoUrl },
  };
}

function groupDividendsByMonth(items) {
  const groups = new Map();
  items.forEach((dividend) => {
    const [year, month] = String(dividend.paymentDate ?? '').slice(0, 7).split('-');
    const key = year && month ? `${year}-${month}` : 'sem-data';
    if (!groups.has(key)) {
      const monthDate = year && month ? new Date(Date.UTC(Number(year), Number(month) - 1, 1)) : null;
      const monthText = monthDate
        ? new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(monthDate)
        : 'Data não informada';
      groups.set(key, { key, label: monthText.charAt(0).toLocaleUpperCase('pt-BR') + monthText.slice(1), items: [], total: 0 });
    }
    const group = groups.get(key);
    group.items.push(dividend);
    group.total += Number(dividend.totalAmount) || 0;
  });
  return [...groups.values()];
}

export default function Dividends() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const page = Math.max(0, Number(params.get('page')) || 0);
  const sizeValue = Number(params.get('size'));
  const size = PAGE_SIZES.includes(sizeValue) ? sizeValue : PAGE_SIZES[0];
  const accountId = params.get('conta') || '';
  const assetId = params.get('ativo') || '';
  const assetTicker = params.get('ativoTicker') || '';
  const type = params.get('tipo') || '';
  const startDate = params.get('de') || '';
  const endDate = params.get('ate') || '';
  const rangeInvalid = !!(startDate && endDate && startDate > endDate);
  const hasFilters = !!(accountId || assetId || type || startDate || endDate);
  const accountsState = useAsync(accountService.listAll);
  const accounts = accountsState.data ?? [];
  const accountsById = useMemo(() => Object.fromEntries(accounts.map((account) => [account.id, account])), [accounts]);
  const filterValues = { accountId, assetId, assetTicker, type, startDate, endDate };
  const emptyFilterValues = { accountId: '', assetId: '', assetTicker: '', type: '', startDate: '', endDate: '' };
  const activeFilterCount = [accountId, assetId, type, startDate, endDate].filter(Boolean).length;
  const filterSummary = [
    accountId && `Corretora: ${accountsById[accountId]?.name ?? `#${accountId}`}`,
    assetId && `Ativo: ${assetTicker || `#${assetId}`}`,
    type && `Tipo: ${dividendTypeLabels[type] ?? type}`,
    startDate && `De: ${formatDate(startDate)}`,
    endDate && `Até: ${formatDate(endDate)}`,
  ].filter(Boolean).join(' · ');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function update(patch) {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === '' || value == null || (key === 'page' && value === 0) || (key === 'size' && value === PAGE_SIZES[0])) next.delete(key);
      else next.set(key, String(value));
    });
    setParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams();
    if (size !== PAGE_SIZES[0]) next.set('size', String(size));
    setParams(next, { replace: true });
  }

  function changeDesktopFilters(patch) {
    const urlPatch = {};
    if ('accountId' in patch) urlPatch.conta = patch.accountId;
    if ('assetId' in patch) urlPatch.ativo = patch.assetId;
    if ('assetTicker' in patch) urlPatch.ativoTicker = patch.assetTicker;
    if ('type' in patch) urlPatch.tipo = patch.type;
    if ('startDate' in patch) urlPatch.de = patch.startDate;
    if ('endDate' in patch) urlPatch.ate = patch.endDate;
    update({ ...urlPatch, page: 0 });
  }

  function applyMobileFilters(filters) {
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) return false;
    if (![filters.accountId, filters.assetId, filters.type, filters.startDate, filters.endDate].some(Boolean)) {
      clearFilters();
      return true;
    }
    changeDesktopFilters(filters);
    return true;
  }

  function renderFilterFields(values, change, mode) {
    return (
      <div className={`grid gap-3 ${mode === 'mobile' ? '' : 'sm:grid-cols-2 xl:grid-cols-5'}`}>
        <Filter label="Corretora">
          <select value={values.accountId} onChange={(event) => change({ accountId: event.target.value })} className={inputCls}>
            <option value="">Todas</option>
            {accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
          </select>
        </Filter>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-muted">Ativo</span>
          {values.assetId ? (
            <div className="flex h-11 items-center justify-between gap-2 rounded-lg border border-line bg-soft px-3.5">
              <span className="truncate text-sm font-bold text-brand-text">{values.assetTicker || `Ativo #${values.assetId}`}</span>
              <button type="button" onClick={() => change({ assetId: '', assetTicker: '' })} aria-label="Remover filtro de ativo" className="rounded-md p-1 text-muted hover:text-ink"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <AssetSearch label="Filtrar por ativo" placeholder="Ticker do ativo" clearOnSelect onSelect={(asset) => change({ assetId: asset.id, assetTicker: asset.ticker })} />
          )}
        </div>

        <Filter label="Tipo">
          <select value={values.type} onChange={(event) => change({ type: event.target.value })} className={inputCls}>
            <option value="">Todos</option>
            {Object.entries(dividendTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Filter>
        <Filter label="De"><input type="date" value={values.startDate} onChange={(event) => change({ startDate: event.target.value })} className={inputCls} /></Filter>
        <Filter label="Até"><input type="date" value={values.endDate} onChange={(event) => change({ endDate: event.target.value })} className={inputCls} /></Filter>
      </div>
    );
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    if (rangeInvalid) {
      setLoading(false);
      return () => controller.abort();
    }
    dividendService.list({ accountId, assetId, type, startDate, endDate, page, size }, controller.signal)
      .then(setData)
      .catch((requestError) => {
        if (requestError.code === 'ERR_CANCELED') return;
        setError(parseApiError(requestError).message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [accountId, assetId, type, startDate, endDate, page, size, reloadKey, rangeInvalid]);

  const items = data?.content ?? [];
  const monthGroups = useMemo(() => groupDividendsByMonth(items), [items]);
  const empty = !loading && !error && !rangeInvalid && items.length === 0;

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(dividend) {
    setEditing(dividend);
    setFormOpen(true);
  }

  function onSaved(message) {
    setFormOpen(false);
    setEditing(null);
    toast(message);
    update({ page: 0 });
    setReloadKey((key) => key + 1);
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await dividendService.remove(toDelete.id);
      toast('Provento excluído.');
      setToDelete(null);
      if (items.length === 1 && page > 0) update({ page: page - 1 });
      else setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast(parseApiError(requestError).message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-col-reverse gap-4 lg:flex-col">
        <div className="flex justify-end">
          <Button onClick={openCreate} className="h-11"><Plus className="h-4 w-4" />Novo provento</Button>
        </div>
        <ResponsiveFilterPanel
          values={filterValues}
          activeCount={activeFilterCount}
          summary={filterSummary}
          renderFields={renderFilterFields}
          onDesktopChange={changeDesktopFilters}
          onApply={applyMobileFilters}
          onClearApplied={clearFilters}
          emptyValues={emptyFilterValues}
          validate={(filters) => !!(filters.startDate && filters.endDate && filters.startDate > filters.endDate)}
        />
      </div>

      {error && <Alert>{error} <button onClick={() => setReloadKey((key) => key + 1)} className="font-semibold underline">Tentar novamente</button></Alert>}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface" aria-label="Lista de proventos">
        {empty ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-text"><Coins className="h-7 w-7" /></span>
            <h2 className="text-lg font-bold">{hasFilters ? 'Nenhum provento encontrado' : 'Você ainda não registrou proventos'}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">{hasFilters ? 'Ajuste ou limpe os filtros para ver mais resultados.' : 'Registre os valores recebidos para acompanhar os proventos da sua carteira.'}</p>
            {hasFilters ? <Button variant="secondary" onClick={clearFilters} className="mt-5">Limpar filtros</Button> : <Button onClick={openCreate} className="mt-5"><Plus className="h-4 w-4" />Novo provento</Button>}
          </div>
        ) : (
          <>
            {monthGroups.map((group) => (
              <section key={group.key} aria-labelledby={`dividend-group-${group.key}`} className="border-b border-line last:border-0">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-soft/60 px-4 py-3 sm:px-5">
                  <h3 id={`dividend-group-${group.key}`} className="text-sm font-bold text-ink">{group.label}</h3>
                  <p className="text-right text-xs text-muted">
                    <span className="mr-2">Total nesta página</span>
                    <span className="whitespace-nowrap font-bold tabular-nums text-ink">{formatCurrency(group.total)}</span>
                  </p>
                </header>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <caption className="sr-only">Proventos de {group.label}</caption>
                    <DividendTableHead />
                    <tbody className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
                      {group.items.map((dividend) => {
                  const asset = getAsset(dividend);
                  const accountName = dividend.accountName ?? accountsById[dividend.accountId]?.name ?? `Corretora #${dividend.accountId}`;
                  return (
                    <tr key={dividend.id} className="border-b border-line last:border-0">
                      <td className="px-4 py-3.5 sm:px-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <AssetLogo asset={asset.logo} />
                          <div className="min-w-0">
                            {asset.ticker ? <Link to={`/ativos/${encodeURIComponent(asset.ticker)}`} className="font-bold text-brand-text hover:underline">{asset.ticker}</Link> : <span className="font-bold">Ativo #{dividend.assetId ?? dividend.asset?.id ?? '—'}</span>}
                            {asset.name && <p className="max-w-[14rem] truncate text-xs text-muted" title={asset.name}>{asset.name}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums sm:px-5">{formatDate(dividend.paymentDate)}</td>
                      <td className="hidden px-5 py-3.5 text-muted md:table-cell">{accountName}</td>
                      <td className="px-4 py-3.5 sm:px-5"><DividendTypeBadge type={dividend.type} /></td>
                      <td className="hidden px-5 py-3.5 text-right tabular-nums sm:table-cell">{formatNumber(dividend.quantity)}</td>
                      <td className="hidden px-5 py-3.5 text-right tabular-nums xl:table-cell">{formatCurrency(dividend.unitAmount)}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums sm:px-5">{formatCurrency(dividend.totalAmount)}</td>
                      <td className="px-2 py-3.5 sm:px-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openEdit(dividend)} aria-label={`Editar provento de ${asset.ticker ?? 'ativo'}`} title="Editar" className="rounded-lg p-2 text-muted hover:bg-soft hover:text-ink"><Pencil className="h-[18px] w-[18px]" /></button>
                          <button onClick={() => setToDelete(dividend)} aria-label={`Excluir provento de ${asset.ticker ?? 'ativo'}`} title="Excluir" className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger"><Trash2 className="h-[18px] w-[18px]" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
            {!items.length && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm" aria-label="Proventos">
                  <DividendTableHead />
                  {loading && <tbody>{[0, 1, 2, 3].map((row) => <tr key={row} className="border-b border-line last:border-0"><td colSpan={8} className="px-5 py-4"><div className="h-10 animate-pulse rounded bg-soft" /></td></tr>)}</tbody>}
                </table>
              </div>
            )}
          </>
        )}

        {!empty && <Pagination page={page} totalPages={data?.totalPages ?? 0} totalElements={data?.totalElements ?? 0} pageSize={size} pageSizeOptions={PAGE_SIZES} singular="provento" plural="proventos" onPageChange={(nextPage) => update({ page: nextPage })} onPageSizeChange={(nextSize) => update({ size: nextSize, page: 0 })} />}
      </section>

      {accountsState.error && <Alert>{accountsState.error} <button onClick={accountsState.reload} className="font-semibold underline">Tentar novamente</button></Alert>}
      <DividendFormModal open={formOpen} accounts={accounts} accountsLoading={accountsState.loading} accountsError={accountsState.error} onRetryAccounts={accountsState.reload} dividend={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSaved={onSaved} />

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Excluir provento?">
        {toDelete && (
          <p className="text-sm text-muted">
            Excluir o provento de <strong className="text-ink">{getAsset(toDelete).ticker ?? `ativo #${toDelete.assetId}`}</strong>, com pagamento em {formatDate(toDelete.paymentDate)} e total de {formatCurrency(toDelete.totalAmount)}? Essa ação não pode ser desfeita.
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setToDelete(null)}>Cancelar</Button>
          <Button variant="danger" loading={deleting} onClick={confirmDelete}>Excluir</Button>
        </div>
      </Modal>
    </div>
  );
}
