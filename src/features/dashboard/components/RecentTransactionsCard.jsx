import { ArrowRight, ReceiptText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui';
import { accountService } from '@/features/accounts';
import { AssetLogo } from '@/features/assets';
import { transactionService, TransactionTypeBadge, txAsset } from '@/features/transactions';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate, formatNumber, MASK } from '@/utils/format';

const loadRecentTransactions = (signal) => transactionService.list({
  size: 5,
  sort: 'transactionDate,desc',
}, signal);

function HeaderLink() {
  return (
    <Link to="/transacoes" className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-bold tracking-wide text-brand-text hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
      VER TODAS <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

function LoadingRows() {
  return (
    <div className="overflow-hidden" aria-busy="true" role="status" aria-label="Carregando negociações">
      <table className="w-full table-fixed text-left text-[10px] sm:text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            <th className="px-1 py-3 font-medium">Ativo</th>
            <th className="whitespace-nowrap px-1 py-3 font-medium">Data</th>
            <th className="px-1 py-3 font-medium">Corretora</th>
            <th className="px-1 py-3 font-medium">Tipo</th>
            <th className="hidden px-3 py-3 text-right font-medium 2xl:table-cell">Quantidade</th>
            <th className="hidden px-3 py-3 text-right font-medium 2xl:table-cell">Preço unitário</th>
            <th className="px-1 py-3 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody>{[0, 1, 2].map((row) => <tr key={row} className="border-b border-line last:border-0"><td colSpan={7} className="px-3 py-3 sm:px-5"><span className="block h-8 animate-pulse rounded bg-soft" /></td></tr>)}</tbody>
      </table>
    </div>
  );
}

export default function RecentTransactionsCard({ hidden = false }) {
  const { data, loading, error, reload } = useAsync(loadRecentTransactions);
  const accountState = useAsync(accountService.listAll);
  const accountsById = Object.fromEntries((accountState.data ?? []).map((account) => [account.id, account]));
  const items = data?.content ?? [];

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface" aria-labelledby="recent-transactions-title">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 sm:px-5">
        <h2 id="recent-transactions-title" className="text-lg font-bold tracking-tight">Últimas negociações</h2>
        <HeaderLink />
      </header>

      {loading && !data && <LoadingRows />}

      {error && (
        <div className="p-4 sm:p-5">
          <Alert>
            {error}{' '}
            <button onClick={reload} className="min-h-11 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">Tentar novamente</button>
          </Alert>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="flex flex-col items-center px-5 py-10 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand-text">
            <ReceiptText className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="font-bold">Nenhuma negociação registrada</p>
          <p className="mt-1 text-sm text-muted">Suas compras e vendas recentes aparecerão aqui.</p>
        </div>
      )}

      {items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-left text-[10px] sm:text-sm">
            <caption className="sr-only">As cinco negociações mais recentes</caption>
            <colgroup>
              <col className="w-[26%] sm:w-[25%] 2xl:w-[22%]" />
              <col className="w-[18%] sm:w-[19%] 2xl:w-[12%]" />
              <col className="w-[15%] sm:w-[16%] 2xl:w-[14%]" />
              <col className="w-[22%] sm:w-[19%] 2xl:w-[12%]" />
              <col className="hidden 2xl:table-column 2xl:w-[12%]" />
              <col className="hidden 2xl:table-column 2xl:w-[14%]" />
              <col className="w-[19%] sm:w-[21%] 2xl:w-[14%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="px-1 py-3 font-medium sm:px-3">Ativo</th>
                <th scope="col" className="whitespace-nowrap px-0.5 py-3 font-medium sm:px-2">Data</th>
                <th scope="col" className="px-0.5 py-3 text-[9px] font-medium sm:px-2 sm:text-xs 2xl:text-sm">Corretora</th>
                <th scope="col" className="px-0.5 py-3 font-medium sm:px-2">Tipo</th>
                <th scope="col" className="hidden px-3 py-3 text-right font-medium 2xl:table-cell">Quantidade</th>
                <th scope="col" className="hidden px-3 py-3 text-right font-medium 2xl:table-cell">Preço unitário</th>
                <th scope="col" className="whitespace-nowrap px-0.5 py-3 text-right font-medium sm:px-3">Total</th>
              </tr>
            </thead>
            <tbody className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
              {items.map((transaction) => {
                const asset = txAsset(transaction);
                const ticker = asset.ticker ?? `Ativo #${transaction.assetId}`;
                const accountName = transaction.accountName ?? accountsById[transaction.accountId]?.name ?? `Conta #${transaction.accountId}`;
                return (
                  <tr key={transaction.id} className="border-b border-line last:border-0">
                    <td className="px-1 py-2.5 sm:px-3 sm:py-3">
                      <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
                        <AssetLogo asset={asset.logo} size="sm" />
                        <div className="min-w-0">
                          {asset.ticker
                            ? <Link to={`/ativos/${encodeURIComponent(asset.ticker)}`} className="block min-h-6 truncate font-bold text-brand-text hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" title={asset.ticker}>{asset.ticker}</Link>
                            : <span className="block truncate font-bold" title={ticker}>{ticker}</span>}
                          {asset.name && <p className="hidden max-w-36 truncate text-xs text-muted sm:block" title={asset.name}>{asset.name}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-0.5 py-2.5 text-[10px] tabular-nums sm:px-2 sm:py-3 sm:text-sm">{formatDate(transaction.transactionDate)}</td>
                    <td className="min-w-0 px-0.5 py-2.5 text-[10px] text-muted sm:px-2 sm:py-3 sm:text-sm"><span className="block truncate" title={accountName}>{accountName}</span></td>
                    <td className="px-0 py-2.5 sm:px-2 sm:py-3"><TransactionTypeBadge type={transaction.type} /></td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-right tabular-nums 2xl:table-cell">{formatNumber(transaction.quantity)}</td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-right tabular-nums 2xl:table-cell">{hidden ? MASK : formatCurrency(transaction.unitPrice)}</td>
                    <td className="whitespace-nowrap px-0.5 py-2.5 text-right text-[10px] font-semibold tabular-nums sm:px-3 sm:py-3 sm:text-sm">{hidden ? MASK : formatCurrency(transaction.totalAmount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
