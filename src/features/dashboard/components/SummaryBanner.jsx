import { Eye, EyeOff, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { Alert } from '@/components/ui';
import { formatCurrency, formatDate, formatPercent, MASK } from '@/utils/format';

function Skeleton() {
  return (
    <div className="flex items-center gap-4" aria-busy="true">
      <div className="h-12 w-12 animate-pulse rounded-xl bg-soft" />
      <div className="flex-1 space-y-2">
        <div className="h-5 w-3/4 animate-pulse rounded bg-soft" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-soft" />
      </div>
      <div className="hidden h-10 w-40 animate-pulse rounded bg-soft sm:block" />
    </div>
  );
}

function headline(profit, percent) {
  const amount = formatCurrency(Math.abs(profit));
  const pct = formatPercent(percent, { sign: true });
  if (profit > 0) return { text: `Sua carteira rendeu ${amount} (${pct}) sobre o valor investido.`, tone: 'up' };
  if (profit < 0) return { text: `Sua carteira está ${amount} (${pct}) abaixo do valor investido.`, tone: 'down' };
  return { text: 'Sua carteira está igual ao valor investido.', tone: 'flat' };
}

const tones = {
  up: { icon: TrendingUp, box: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', text: 'text-emerald-700 dark:text-emerald-300' },
  down: { icon: TrendingDown, box: 'bg-danger/10 text-danger', text: 'text-danger' },
  flat: { icon: Minus, box: 'bg-soft text-brand-text', text: 'text-ink' },
};

export default function SummaryBanner({ state, hidden, onToggleHidden }) {
  const { data, loading, error, reload } = state;

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:px-7" aria-label="Resumo da carteira">
      {loading && !data && <Skeleton />}

      {error && (
        <Alert>
          {error} <button onClick={reload} className="font-semibold underline">Tentar novamente</button>
        </Alert>
      )}

      {data && (() => {
        const { text, tone } = headline(data.totalProfit, data.profitability);
        const { icon: Icon, box, text: textTone } = tones[tone];
        return (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
            <div className="flex flex-1 items-center gap-4">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${box}`}>
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-lg font-bold leading-snug">
                  {hidden
                    ? <>Sua carteira está <span className={textTone}>{formatPercent(data.profitability, { sign: true })}</span> em relação ao valor investido.</>
                    : text}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  Você investiu <strong className="font-semibold text-ink">{hidden ? MASK : formatCurrency(data.totalInvested)}</strong> até hoje.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between lg:justify-end lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              <div className="min-w-0">
                <p className="text-sm text-muted">Valor até {formatDate(new Date().toISOString())}</p>
                <p className="text-3xl font-extrabold tracking-tight">{hidden ? MASK : formatCurrency(data.totalPatrimony)}</p>
              </div>
              <button
                onClick={onToggleHidden}
                aria-pressed={hidden}
                className="inline-flex h-10 shrink-0 self-end items-center gap-2 rounded-lg border border-line px-3.5 text-sm font-semibold text-muted transition-colors hover:bg-soft hover:text-ink sm:self-auto"
              >
                {hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                {hidden ? 'Mostrar valores' : 'Ocultar valores'}
              </button>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
