import { ArrowRight, ReceiptText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui';
import { AssetLogo } from '@/features/assets';
import { transactionService, TransactionTypeBadge, txAsset } from '@/features/transactions';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format';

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

export default function RecentTransactionsCard() {
  const { data, loading, error, reload } = useAsync(loadRecentTransactions);
  const items = data?.content ?? [];

  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface" aria-labelledby="recent-transactions-title">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <h2 id="recent-transactions-title" className="text-lg font-bold tracking-tight">Últimas negociações</h2>
        <HeaderLink />
      </header>

      {loading && !data && (
        <ul className="divide-y divide-line px-4 sm:px-5" aria-label="Carregando negociações" aria-busy="true">
          {[0, 1, 2, 3, 4].map((item) => (
            <li key={item} className="flex items-center gap-3 py-3.5">
              <span className="h-10 w-10 animate-pulse rounded-lg bg-soft" />
              <span className="min-w-0 flex-1 space-y-2">
                <span className="block h-4 w-32 animate-pulse rounded bg-soft" />
                <span className="block h-3 w-48 max-w-full animate-pulse rounded bg-soft" />
              </span>
              <span className="h-4 w-20 animate-pulse rounded bg-soft" />
            </li>
          ))}
        </ul>
      )}

      {error && (
        <div className="p-4 sm:p-5">
          <Alert>
            {error}{' '}
            <button onClick={reload} className="font-semibold underline">Tentar novamente</button>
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
        <ul className="divide-y divide-line px-4 sm:px-5">
          {items.map((transaction) => {
            const asset = txAsset(transaction);
            const details = `${formatDate(transaction.transactionDate)} · Qtd. ${formatNumber(transaction.quantity)}`;
            return (
              <li key={transaction.id} className="flex min-w-0 items-center justify-between gap-3 py-2">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <AssetLogo asset={asset.logo} size="sm" />
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-3">
                    <div className="min-w-0 sm:w-36 sm:shrink-0">
                      <div className="flex min-w-0 items-center gap-2">
                        {asset.ticker
                          ? <Link to={`/ativos/${encodeURIComponent(asset.ticker)}`} className="shrink-0 font-bold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">{asset.ticker}</Link>
                          : <span className="shrink-0 font-bold">Ativo #{transaction.assetId}</span>}
                        <TransactionTypeBadge type={transaction.type} />
                      </div>
                      {asset.name && <p className="hidden truncate text-[11px] text-muted sm:block" title={asset.name}>{asset.name}</p>}
                      <p className="mt-0.5 truncate text-[11px] text-muted sm:hidden" title={[asset.name, details].filter(Boolean).join(' · ')}>
                        {asset.name ? `${asset.name} · ` : ''}{details}
                      </p>
                    </div>
                    <p className="hidden min-w-0 truncate text-xs text-muted sm:block">{details}</p>
                  </div>
                </div>
                <span className="shrink-0 text-right text-sm font-bold tabular-nums sm:text-base">{formatCurrency(transaction.totalAmount)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
