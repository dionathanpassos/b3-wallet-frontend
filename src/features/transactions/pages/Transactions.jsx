import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, ReceiptText, Trash2, X } from 'lucide-react';
import { AssetLogo, AssetSearch, TypeBadge } from '@/features/assets';
import { Alert, Button, Modal, Pagination } from '@/components/ui';
import TransactionFormModal from '../components/TransactionFormModal';
import TransactionTypeBadge from '../components/TransactionTypeBadge';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { accountService } from '@/features/accounts';
import { transactionService } from '../services/transactionService';
import { TRANSACTION_TYPES, transactionTypeLabel, txAsset } from '../utils/transactions';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format';
import { parseApiError } from '@/utils/errors';
import ResponsiveFilterPanel from '@/components/ui/ResponsiveFilterPanel';

const PAGE_SIZES = [10, 20, 50];
const inputCls = 'h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/25';

function Filter({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

export default function Transactions() {
  const toast = useToast();
  // Filtros e paginação ficam na URL para sobreviver a recarregar/voltar.
  const [params, setParams] = useSearchParams();
  const accountId = params.get('conta') || '';
  const assetId = params.get('ativo') || '';
  const assetTicker = params.get('ativoTicker') || '';
  const type = params.get('tipo') || '';
  const startDate = params.get('de') || '';
  const endDate = params.get('ate') || '';
  const page = Math.max(0, Number(params.get('page')) || 0);
  const sizeParam = Number(params.get('size'));
  const size = PAGE_SIZES.includes(sizeParam) ? sizeParam : PAGE_SIZES[0];

  const accountsState = useAsync(accountService.listAll);
  const accounts = accountsState.data ?? [];
  const accountsById = useMemo(() => Object.fromEntries(accounts.map((a) => [a.id, a])), [accounts]);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function update(patch) {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, val]) => {
      if (val === '' || val == null || (key === 'page' && val === 0) || (key === 'size' && val === PAGE_SIZES[0])) next.delete(key);
      else next.set(key, String(val));
    });
    setParams(next, { replace: true });
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    transactionService
      .list({ accountId, assetId, type, startDate, endDate, page, size }, controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setError(parseApiError(err).message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [accountId, assetId, type, startDate, endDate, page, size, reloadKey]);

  const items = data?.content ?? [];
  const isEmpty = !loading && !error && items.length === 0;
  const hasFilters = !!(accountId || assetId || type || startDate || endDate);
  const filterValues = { accountId, assetId, assetTicker, type, startDate, endDate };
  const emptyFilterValues = { accountId: '', assetId: '', assetTicker: '', type: '', startDate: '', endDate: '' };
  const activeFilterCount = [accountId, assetId, type, startDate, endDate].filter(Boolean).length;
  const filterSummary = [
    accountId && `Corretora: ${accountsById[accountId]?.name ?? `#${accountId}`}`,
    assetId && `Ativo: ${assetTicker || `#${assetId}`}`,
    type && `Tipo: ${transactionTypeLabel(type)}`,
    startDate && `De: ${formatDate(startDate)}`,
    endDate && `Até: ${formatDate(endDate)}`,
  ].filter(Boolean).join(' · ');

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
          <select value={values.accountId} onChange={(e) => change({ accountId: e.target.value })} className={inputCls}>
            <option value="">Todas</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </Filter>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-muted">Ativo</span>
          {values.assetId ? (
            <div className="flex h-11 items-center justify-between gap-2 rounded-lg border border-line bg-soft px-3.5">
              <span className="text-sm font-bold text-brand-text">{values.assetTicker || `#${values.assetId}`}</span>
              <button type="button" onClick={() => change({ assetId: '', assetTicker: '' })} aria-label="Remover filtro de ativo" className="rounded-md p-1 text-muted hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <AssetSearch
              label="Filtrar por ativo"
              placeholder="Ticker do ativo"
              clearOnSelect
              onSelect={(a) => change({ assetId: a.id, assetTicker: a.ticker })}
            />
          )}
        </div>

        <Filter label="Tipo">
          <select value={values.type} onChange={(e) => change({ type: e.target.value })} className={inputCls}>
            <option value="">Todos</option>
            {TRANSACTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Filter>

        <Filter label="De"><input type="date" value={values.startDate} onChange={(e) => change({ startDate: e.target.value })} className={inputCls} /></Filter>
        <Filter label="Até"><input type="date" value={values.endDate} onChange={(e) => change({ endDate: e.target.value })} className={inputCls} /></Filter>
      </div>
    );
  }

  function onSaved(message) {
    setFormOpen(false);
    toast(message);
    update({ page: 0 });
    setReloadKey((k) => k + 1);
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await transactionService.remove(toDelete.id);
      toast('Transação excluída.');
      setToDelete(null);
      if (items.length === 1 && page > 0) update({ page: page - 1 });
      else setReloadKey((k) => k + 1);
    } catch (err) {
      toast(parseApiError(err).message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  const accountName = (tx) => tx.accountName ?? accountsById[tx.accountId]?.name ?? `Conta #${tx.accountId}`;
  const deleteInfo = toDelete ? txAsset(toDelete) : null;

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-col-reverse gap-4 lg:flex-col">
        <div className="flex justify-end">
          <Button onClick={() => setFormOpen(true)} className="h-11"><Plus className="h-4 w-4" />Nova transação</Button>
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

      {error && (
        <Alert>
          {error} <button onClick={() => setReloadKey((k) => k + 1)} className="font-semibold underline">Tentar novamente</button>
        </Alert>
      )}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        {isEmpty ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-text"><ReceiptText className="h-7 w-7" /></span>
            <h2 className="text-lg font-bold">{hasFilters ? 'Nenhuma transação encontrada' : 'Você ainda não registrou transações'}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {hasFilters ? 'Ajuste ou limpe os filtros para ver mais resultados.' : 'Registre sua primeira compra ou venda para começar a acompanhar a carteira.'}
            </p>
            {!hasFilters && <Button onClick={() => setFormOpen(true)} className="mt-5"><Plus className="h-4 w-4" />Nova transação</Button>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="px-5 py-3.5 font-medium">Ativo</th>
                  <th className="px-5 py-3.5 font-medium">Data</th>
                  <th className="hidden px-5 py-3.5 font-medium md:table-cell">Corretora</th>
                  <th className="px-5 py-3.5 font-medium">Tipo</th>
                  <th className="hidden px-5 py-3.5 text-right font-medium sm:table-cell">Qtd.</th>
                  <th className="hidden px-5 py-3.5 text-right font-medium xl:table-cell">Preço unit.</th>
                  <th className="px-5 py-3.5 text-right font-medium">Total</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
                {loading && items.length === 0 && [0, 1, 2, 3].map((i) => (
                  <tr key={i} className="border-b border-line last:border-0">
                    <td colSpan={8} className="px-5 py-4"><div className="h-10 animate-pulse rounded bg-soft" /></td>
                  </tr>
                ))}
                {items.map((tx) => {
                  const a = txAsset(tx);
                  return (
                    <tr key={tx.id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <AssetLogo asset={a.logo} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {a.ticker
                                ? <Link to={`/ativos/${encodeURIComponent(a.ticker)}`} className="font-bold text-brand-text hover:underline">{a.ticker}</Link>
                                : <span className="font-bold">Ativo #{tx.assetId}</span>}
                              {a.type && <TypeBadge type={a.type} />}
                            </div>
                            {a.name && <p className="max-w-[14rem] truncate text-xs text-muted sm:max-w-xs" title={a.name}>{a.name}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">{formatDate(tx.transactionDate)}</td>
                      <td className="hidden px-5 py-3.5 text-muted md:table-cell">{accountName(tx)}</td>
                      <td className="px-5 py-3.5"><TransactionTypeBadge type={tx.type} /></td>
                      <td className="hidden px-5 py-3.5 text-right tabular-nums sm:table-cell">{formatNumber(tx.quantity)}</td>
                      <td className="hidden px-5 py-3.5 text-right tabular-nums xl:table-cell">{formatCurrency(tx.unitPrice)}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums">{formatCurrency(tx.totalAmount)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end">
                          <button onClick={() => setToDelete(tx)} aria-label={`Excluir transação de ${a.ticker ?? 'ativo'} em ${formatDate(tx.transactionDate)}`} title="Excluir" className="rounded-lg p-2 text-muted hover:bg-danger/10 hover:text-danger">
                            <Trash2 className="h-[18px] w-[18px]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
          singular="transação"
          plural="transações"
          onPageChange={(p) => update({ page: p })}
          onPageSizeChange={(n) => update({ size: n, page: 0 })}
        />
      </section>

      <TransactionFormModal open={formOpen} accounts={accounts} onClose={() => setFormOpen(false)} onSaved={onSaved} />

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Excluir transação?">
        {toDelete && (
          <p className="text-sm text-muted">
            {transactionTypeLabel(toDelete.type)} de <strong className="text-ink">{formatNumber(toDelete.quantity)} × {deleteInfo.ticker ?? `ativo #${toDelete.assetId}`}</strong> em {formatDate(toDelete.transactionDate)}, no valor de {formatCurrency(toDelete.totalAmount)}. Essa ação não pode ser desfeita e altera o patrimônio da carteira.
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
