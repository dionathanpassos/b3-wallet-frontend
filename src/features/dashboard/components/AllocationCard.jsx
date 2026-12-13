import { Link } from 'react-router-dom';
import { ArrowRight, Landmark } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Alert } from '@/components/ui';
import { formatCurrency, formatPercent, MASK } from '@/utils/format';

const color = (i) => `rgb(var(--chart-${(i % 6) + 1}))`;

function AllocationTooltip({ active, payload, hidden }) {
  if (!active || !payload?.length) return null;
  const segment = payload[0].payload;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-ink">{segment.category}</p>
      <p className="text-muted">{hidden ? MASK : formatCurrency(segment.amount)}</p>
    </div>
  );
}

export default function AllocationCard({ state, hidden }) {
  const { data, loading, error, reload } = state;
  const today = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const segments = (data?.items ?? [])
    .map((item) => ({ ...item, amount: Number(item.amount) }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const total = segments.reduce((sum, segment) => sum + segment.amount, 0);

  return (
    <section className="flex h-[380px] md:h-[320px] min-w-0 flex-col rounded-2xl border border-line bg-surface p-5 sm:p-6" aria-label="Minha carteira">
      <div className="flex items-start justify-between gap-3 border-b border-line pb-3 xl:h-16 xl:min-h-0 xl:shrink-0 xl:items-center xl:pb-0">
        <div className="min-w-0">
          <h2 className="whitespace-nowrap text-lg font-extrabold tracking-tight sm:text-xl">Minha Carteira</h2>
          <p className="text-sm text-muted">{today}</p>
        </div>
        <Link to="/carteira" aria-label="Visão geral da carteira" title="Visão geral da carteira" className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-right text-[11px] font-bold tracking-wide text-brand-text hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:text-xs">
          <span className="sm:hidden">VER CARTEIRA</span>
          <span className="hidden sm:inline">VISÃO GERAL DA CARTEIRA</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-auto min-h-0 flex-1 pt-2">
        {loading && !data && (
          <div className="grid h-full min-h-0 items-center gap-4 md:grid-cols-2" aria-busy="true">
            <div className="h-full min-h-0 w-full animate-pulse rounded-2xl bg-soft" />
            <div className="space-y-4">{[0, 1, 2].map((i) => <div key={i} className="h-5 animate-pulse rounded bg-soft" />)}</div>
          </div>
        )}

        {error && (
          <div className="flex h-full min-h-0 items-center">
            <Alert>{error} <button onClick={reload} className="font-semibold underline">Tentar novamente</button></Alert>
          </div>
        )}

        {data && segments.length === 0 && (
          <div className="flex h-full min-h-0 flex-col items-center justify-center text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand-text"><Landmark className="h-6 w-6" /></span>
            <p className="font-bold">Sua carteira ainda está vazia</p>
            <p className="mt-1 max-w-xs text-sm text-muted">Cadastre uma corretora e registre suas primeiras transações para ver a distribuição aqui.</p>
            <Link to="/corretoras" className="mt-4 inline-flex h-10 items-center rounded-lg border border-brand px-4 text-sm font-semibold text-brand-text hover:bg-soft">Ir para corretoras</Link>
          </div>
        )}

        {data && segments.length > 0 && (
          <div className="grid h-full min-h-0 grid-rows-[minmax(0,1fr)_auto] items-end gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:grid-rows-1 md:gap-6">
            <div className="relative h-full min-h-0 min-w-0" role="img" aria-label="Distribuição do patrimônio por categoria">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="100%"
                    startAngle={180}
                    endAngle={0}
                    innerRadius={115}
                    outerRadius={165}
                    paddingAngle={1}
                    stroke="rgb(var(--surface))"
                    strokeWidth={3}
                  >
                    {segments.map((segment, index) => <Cell key={segment.category} fill={color(index)} />)}
                  </Pie>
                  <Tooltip content={<AllocationTooltip hidden={hidden} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-x-0 top-[76%] -translate-y-1/2 text-center">
                <p className="text-lg font-extrabold tracking-tight sm:text-xl">{hidden ? MASK : formatCurrency(total)}</p>
                <p className="text-xs text-muted">Patrimônio total</p>
              </div>
            </div>
            <ul className="space-y-3.5 pb-2">
              {segments.map((segment, index) => (
                <li key={segment.category} className="grid grid-cols-[auto_1fr_auto_3.5rem] items-center gap-x-3 text-sm">
                  <span className="h-3.5 w-3.5 rounded-[3px]" style={{ background: color(index) }} aria-hidden="true" />
                  <span className="font-semibold">{segment.category}</span>
                  <span className="text-right tabular-nums text-muted">{hidden ? MASK : formatCurrency(segment.amount)}</span>
                  <span className="text-right font-semibold tabular-nums">{formatPercent((segment.amount / total) * 100, { digits: 1 })}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
