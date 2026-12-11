import { useEffect, useMemo, useState } from 'react';
import { Building2, ChevronDown, LineChart } from 'lucide-react';
import { Alert } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate, MASK } from '@/utils/format';
import { accountService } from '@/features/accounts';
import { dashboardService } from '../services/dashboardService';

const PERIODS = [
  ['SIX_MONTHS', '6 meses'],
  ['TWELVE_MONTHS', '12 meses'],
  ['TWENTY_FOUR', '24 meses'],
  ['FORTY_EIGHT', '48 meses'],
  ['ALL', 'Todo período'],
];

const accountsLoader = (signal) => accountService.listAll(signal);
const money = (value) => formatCurrency(value);

function EvolutionPlot({ points, compact }) {
  const width = compact ? 340 : 560;
  const height = 280;
  const plot = { left: compact ? 73 : 80, right: compact ? 10 : 12, top: 14, bottom: 45 };
  const plotWidth = width - plot.left - plot.right;
  const plotHeight = height - plot.top - plot.bottom;
  const values = points.map((point) => Number(point.totalMarketValue));
  const low = Math.min(...values, 0);
  const high = Math.max(...values, 0);
  const span = high - low || Math.max(Math.abs(high), 1);
  const min = Math.max(0, low - span * 0.12);
  const max = high + span * 0.12 || 1;
  const x = (index) => plot.left + (points.length === 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth);
  const y = (value) => plot.top + ((max - value) / (max - min || 1)) * plotHeight;
  const path = points.map((point, index) => `${index ? 'L' : 'M'}${x(index)} ${y(Number(point.totalMarketValue))}`).join(' ');
  const area = `${path} L${x(points.length - 1)} ${plot.top + plotHeight} L${x(0)} ${plot.top + plotHeight} Z`;
  const ticks = Array.from({ length: 4 }, (_, index) => min + ((max - min) * index) / 3).reverse();
  const dateIndexes = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];
  const monthLabel = (date) => new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(new Date(`${date}T00:00:00`)).replace('.', '');

  return (
    <svg className="mt-3 h-64 w-full overflow-visible sm:h-[280px]" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Gráfico da evolução patrimonial pelo valor de mercado da carteira">
      <defs>
        <linearGradient id="evolution-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgb(var(--chart-1))" stopOpacity=".24" />
          <stop offset="100%" stopColor="rgb(var(--chart-1))" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((tick, index) => {
        const tickY = plot.top + (plotHeight * index) / 3;
        return (
          <g key={index}>
            <line x1={plot.left} x2={width - plot.right} y1={tickY} y2={tickY} stroke="rgb(var(--line))" strokeDasharray="3 5" />
            <text x={plot.left - 10} y={tickY + 4} textAnchor="end" className="fill-muted" fontSize={compact ? '10' : '12'}>{money(tick)}</text>
          </g>
        );
      })}
      <path d={area} fill="url(#evolution-fill)" />
      <path d={path} fill="none" stroke="rgb(var(--chart-1))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((point, index) => (
        <circle key={`${point.snapshotDate}-${index}`} cx={x(index)} cy={y(Number(point.totalMarketValue))} r="4" fill="rgb(var(--surface))" stroke="rgb(var(--chart-1))" strokeWidth="2">
          <title>{`${formatDate(point.snapshotDate)} · ${money(point.totalMarketValue)}`}</title>
        </circle>
      ))}
      {dateIndexes.map((index) => (
        <text key={index} x={x(index)} y={height - 12} textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'} className="fill-muted" fontSize={compact ? '10' : '12'}>{monthLabel(points[index].snapshotDate)}</text>
      ))}
    </svg>
  );
}

export default function EvolutionCard({ hidden }) {
  const [period, setPeriod] = useState('TWELVE_MONTHS');
  const [accountId, setAccountId] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 639px)').matches);
  const request = useMemo(() => (signal) => dashboardService.evolution({ period, accountId: accountId || undefined }, signal), [period, accountId]);
  const state = useAsync(request);
  const accounts = useAsync(accountsLoader);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setCompact(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const points = Array.isArray(state.data) ? state.data.filter((point) => point.totalMarketValue != null && Number.isFinite(Number(point.totalMarketValue))) : [];
  const selectedAccount = accounts.data?.find((account) => String(account.id) === accountId);
  const lastValue = points.length ? points[points.length - 1].totalMarketValue : null;

  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-6" aria-labelledby="evolution-title">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <div className="relative col-start-1 row-start-1">
          <button
            type="button"
            aria-label={selectedAccount ? `Filtrar por corretora: ${selectedAccount.name}` : 'Filtrar por corretora'}
            aria-expanded={accountMenuOpen}
            aria-haspopup="listbox"
            onClick={() => setAccountMenuOpen((open) => !open)}
            className="flex h-10 max-w-40 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-brand-text hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate text-xs font-semibold">{selectedAccount?.name ?? 'Todas'}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
          {accountMenuOpen && (
            <div role="listbox" aria-label="Filtrar evolução por corretora" className="absolute left-0 top-12 z-20 max-h-56 w-56 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-xl">
              <button type="button" role="option" aria-selected={!accountId} onClick={() => { setAccountId(''); setAccountMenuOpen(false); }} className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm hover:bg-soft ${!accountId ? 'font-semibold text-brand-text' : 'text-ink'}`}>Todas as corretoras</button>
              {accounts.loading && <p className="px-3 py-2 text-xs text-muted">Carregando corretoras…</p>}
              {accounts.error && <p className="px-3 py-2 text-xs text-danger">Não foi possível carregar as corretoras.</p>}
              {(accounts.data ?? []).map((account) => (
                <button key={account.id} type="button" role="option" aria-selected={accountId === String(account.id)} onClick={() => { setAccountId(String(account.id)); setAccountMenuOpen(false); }} className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm hover:bg-soft ${accountId === String(account.id) ? 'font-semibold text-brand-text' : 'text-ink'}`}>
                  <span className="truncate">{account.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <h2 id="evolution-title" className="text-lg font-extrabold tracking-tight">Evolução patrimonial</h2>
          <p className="text-xs text-muted">Valor de mercado da carteira</p>
        </div>
        <label className="sr-only" htmlFor="evolution-period">Período do gráfico</label>
        <select id="evolution-period" value={period} onChange={(event) => setPeriod(event.target.value)} className="col-start-2 row-start-1 h-10 max-w-32 justify-self-end rounded-lg border border-line bg-surface px-2 text-xs font-semibold text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/25 sm:col-start-3 sm:max-w-36 sm:px-3 sm:text-sm">
          {PERIODS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      <div className="mt-3 border-t border-line pt-2">
        {state.loading && <div className="flex h-64 flex-col justify-end gap-4 py-5" aria-busy="true" role="status" aria-label="Carregando evolução patrimonial"><div className="h-28 animate-pulse rounded-t-xl bg-soft" /><div className="h-3 w-1/3 animate-pulse rounded bg-soft" /></div>}
        {state.error && <div className="py-8"><Alert>{state.error} <button onClick={state.reload} className="font-semibold underline">Tentar novamente</button></Alert></div>}
        {state.data && points.length === 0 && !state.loading && !state.error && <div className="flex h-64 flex-col items-center justify-center text-center"><span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand-text"><LineChart className="h-6 w-6" aria-hidden="true" /></span><p className="font-bold">Ainda não há dados para este período</p><p className="mt-1 max-w-xs text-sm text-muted">Quando houver registros de evolução da carteira, eles aparecerão neste gráfico.</p></div>}
        {points.length > 0 && !state.loading && !state.error && (
          <>
            <EvolutionPlot points={points} compact={compact} />
            <div className="flex items-center justify-between gap-3 border-t border-line pt-3 text-xs">
              <span className="inline-flex items-center gap-2 text-muted"><span className="h-2.5 w-2.5 rounded-full bg-[rgb(var(--chart-1))]" aria-hidden="true" />Valor de mercado</span>
              <span className="text-right text-muted">{formatDate(points[points.length - 1].snapshotDate)} <strong className="ml-1 text-sm text-ink">{hidden ? MASK : money(lastValue)}</strong></span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
