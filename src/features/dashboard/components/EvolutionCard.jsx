import { useMemo, useState } from 'react';
import { Building2, ChevronDown, LineChart } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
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

function monthLabel(date) {
  return new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(new Date(`${date}T00:00:00`)).replace('.', '');
}

function EvolutionTooltip({ active, payload, label, hidden }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-lg">
      <p className="text-xs text-muted">{formatDate(label)}</p>
      <p className="font-semibold text-ink">{hidden ? MASK : formatCurrency(payload[0].value)}</p>
    </div>
  );
}

function EvolutionPlot({ points, hidden }) {
  return (
    <div className="h-full min-h-0 w-full min-w-0" role="img" aria-label="Gráfico da evolução patrimonial pelo valor de mercado da carteira">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 16, right: 8, left: 4, bottom: 8 }}>
          <defs>
            <linearGradient id="evolution-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--chart-1))" stopOpacity={0.24} />
              <stop offset="100%" stopColor="rgb(var(--chart-1))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="rgb(var(--line))" strokeDasharray="3 5" />
          <XAxis dataKey="snapshotDate" tickFormatter={monthLabel} tick={{ fill: 'rgb(var(--muted))', fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis tickFormatter={hidden ? () => MASK : money} tick={{ fill: 'rgb(var(--muted))', fontSize: 11 }} tickLine={false} axisLine={false} width={86} tickCount={4} domain={['auto', 'auto']} />
          <Tooltip content={<EvolutionTooltip hidden={hidden} />} cursor={{ stroke: 'rgb(var(--line))', strokeDasharray: '3 4' }} />
          <Area type="monotone" dataKey="totalMarketValue" name="Valor de mercado" stroke="rgb(var(--chart-1))" strokeWidth={2.5} fill="url(#evolution-fill)" dot={false} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function EvolutionCard({ hidden }) {
  const [period, setPeriod] = useState('TWELVE_MONTHS');
  const [accountId, setAccountId] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const request = useMemo(() => (signal) => dashboardService.evolution({ period, accountId: accountId || undefined }, signal), [period, accountId]);
  const state = useAsync(request);
  const accounts = useAsync(accountsLoader);
  const points = Array.isArray(state.data) ? state.data.filter((point) => point.totalMarketValue != null && Number.isFinite(Number(point.totalMarketValue))) : [];
  const selectedAccount = accounts.data?.find((account) => String(account.id) === accountId);
  const lastValue = points.length ? points[points.length - 1].totalMarketValue : null;

  return (
    <section className="flex h-[320px] min-w-0 flex-col rounded-2xl border border-line bg-surface p-5 sm:p-6" aria-labelledby="evolution-title">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-line pb-2 sm:grid-cols-[auto_minmax(0,1fr)_auto] xl:h-16 xl:min-h-0 xl:shrink-0 xl:pb-0">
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

      <div className="mt-auto flex min-h-0 flex-1 flex-col pt-2">
        {state.loading && <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 py-3" aria-busy="true" role="status" aria-label="Carregando evolução patrimonial"><div className="h-24 animate-pulse rounded-t-xl bg-soft" /><div className="h-3 w-1/3 animate-pulse rounded bg-soft" /></div>}
        {state.error && <div className="flex min-h-0 flex-1 items-center"><Alert>{state.error} <button onClick={state.reload} className="font-semibold underline">Tentar novamente</button></Alert></div>}
        {state.data && points.length === 0 && !state.loading && !state.error && <div className="flex min-h-0 flex-1 flex-col items-center justify-center text-center"><span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-brand-text"><LineChart className="h-5 w-5" aria-hidden="true" /></span><p className="font-bold">Ainda não há dados para este período</p><p className="mt-1 max-w-xs text-sm text-muted">Quando houver registros de evolução da carteira, eles aparecerão neste gráfico.</p></div>}
        {points.length > 0 && !state.loading && !state.error && (
          <>
            <EvolutionPlot points={points} hidden={hidden} />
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
