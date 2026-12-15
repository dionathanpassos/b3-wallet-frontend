import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Coins, Pencil, Plus, Trash2 } from 'lucide-react';
import { Alert, Button, Modal, Pagination } from '@/components/ui';
import { AssetLogo } from '@/features/assets';
import { accountService } from '@/features/accounts';
import { useToast } from '@/context/ToastContext';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format';
import { parseApiError } from '@/utils/errors';
import DividendFormModal from '../components/DividendFormModal';
import { dividendService } from '../services/dividendService';

const PAGE_SIZES = [10, 20, 50];
const dividendTypeLabels = { JCP: 'JCP', DIVIDEND: 'Dividendo', YIELD: 'Rendimento' };

function DividendTypeBadge({ type }) {
  return <span className="inline-flex whitespace-nowrap rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">{dividendTypeLabels[type] ?? type ?? '—'}</span>;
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

export default function Dividends() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const page = Math.max(0, Number(params.get('page')) || 0);
  const sizeValue = Number(params.get('size'));
  const size = PAGE_SIZES.includes(sizeValue) ? sizeValue : PAGE_SIZES[0];
  const accountsState = useAsync(accountService.listAll);
  const accounts = accountsState.data ?? [];
  const accountsById = useMemo(() => Object.fromEntries(accounts.map((account) => [account.id, account])), [accounts]);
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

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    dividendService.list({ page, size }, controller.signal)
      .then(setData)
      .catch((requestError) => {
        if (requestError.code === 'ERR_CANCELED') return;
        setError(parseApiError(requestError).message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, size, reloadKey]);

  const items = data?.content ?? [];
  const empty = !loading && !error && items.length === 0;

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
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate} className="h-11"><Plus className="h-4 w-4" />Novo provento</Button>
      </div>

      {error && <Alert>{error} <button onClick={() => setReloadKey((key) => key + 1)} className="font-semibold underline">Tentar novamente</button></Alert>}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface" aria-label="Lista de proventos">
        {empty ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-text"><Coins className="h-7 w-7" /></span>
            <h2 className="text-lg font-bold">Você ainda não registrou proventos</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">Registre os valores recebidos para acompanhar os proventos da sua carteira.</p>
            <Button onClick={openCreate} className="mt-5"><Plus className="h-4 w-4" />Novo provento</Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <caption className="sr-only">Proventos registrados</caption>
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
              <tbody className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
                {loading && items.length === 0 && [0, 1, 2, 3].map((row) => <tr key={row} className="border-b border-line last:border-0"><td colSpan={8} className="px-5 py-4"><div className="h-10 animate-pulse rounded bg-soft" /></td></tr>)}
                {items.map((dividend) => {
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
