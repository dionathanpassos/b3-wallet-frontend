import { CheckCircle2, EyeOff, TrendingUp } from 'lucide-react';
import { AssetLogo } from '@/features/assets';
import { formatCurrency } from '@/utils/format';
import { useCountUp } from '../hooks/useCountUp';

const PATRIMONY = 48250;
const SEGMENTS = [
  { label: 'Ações', pct: 58, amount: 27985, color: 'var(--chart-1)' },
  { label: 'FIIs', pct: 42, amount: 20265, color: 'var(--chart-2)' },
];
const POSITIONS = [
  { ticker: 'MXRF11', detail: '800 cotas', total: 8120 },
  { ticker: 'PETR4', detail: '200 ações', total: 7300 },
  { ticker: 'ITUB4', detail: '150 ações', total: 4530 },
];

function MiniDonut() {
  let start = 0;
  return (
    <svg viewBox="0 0 220 124" className="w-full" aria-hidden="true">
      {SEGMENTS.map((segment) => {
        const length = segment.pct - 1.6;
        const offset = -(start + 0.8);
        start += segment.pct;
        return <path key={segment.label} d="M 28 112 A 82 82 0 0 1 192 112" pathLength="100" fill="none" strokeWidth="30" strokeDasharray={`${length} 200`} strokeDashoffset={offset} style={{ stroke: `rgb(${segment.color})` }} />;
      })}
    </svg>
  );
}

export default function HeroPreview() {
  const patrimony = useCountUp(PATRIMONY);

  return (
    <div className="relative mx-auto w-full max-w-[34rem] lg:ml-auto lg:mr-0">
      <div className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-brand/[0.07] blur-2xl sm:-inset-8" aria-hidden="true" />
      <div
        role="img"
        aria-label="Exemplo ilustrativo com dados fictícios: patrimônio de R$ 48.250,00, total investido de R$ 44.000,00, resultado positivo de R$ 4.250,00, alocação de 58 por cento em ações e 42 por cento em FIIs, e posições de MXRF11, PETR4 e ITUB4."
        className="relative rounded-3xl border border-line bg-surface p-4 shadow-[0_30px_80px_-30px_rgba(23,52,36,0.35)] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink">Resumo da carteira</p>
          <span className="rounded-full bg-soft px-2.5 py-1 text-[10px] font-bold text-brand-text sm:text-xs">Exemplo ilustrativo</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-sm text-muted">Patrimônio total</p><p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">{formatCurrency(patrimony)}</p></div>
          <span className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-muted"><EyeOff className="h-4 w-4" aria-hidden="true" /> Ocultar valores</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="text-muted">Investido <strong className="font-semibold text-ink">{formatCurrency(44000)}</strong></span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><TrendingUp className="h-4 w-4" aria-hidden="true" /> +{formatCurrency(4250)} (+9,66%)</span>
        </div>

        <div className="mt-5 grid items-center gap-4 border-t border-line pt-5 sm:grid-cols-[10rem_1fr] sm:gap-5">
          <div className="relative"><MiniDonut /><p className="absolute inset-x-0 bottom-0 text-center text-xs text-muted">Alocação</p></div>
          <ul className="space-y-3 text-sm">
            {SEGMENTS.map((segment) => <li key={segment.label} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3"><span className="h-3.5 w-3.5 rounded-[3px]" style={{ background: `rgb(${segment.color})` }} /><span className="font-semibold">{segment.label}</span><span className="whitespace-nowrap tabular-nums text-muted">{segment.pct}% · {formatCurrency(segment.amount)}</span></li>)}
          </ul>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-3 text-sm font-semibold text-ink">Maiores posições</p>
          <ul className="space-y-3">
            {POSITIONS.map((position) => <li key={position.ticker} className="flex items-center gap-2.5 text-xs sm:gap-3 sm:text-sm"><AssetLogo asset={{ ticker: position.ticker }} size="sm" /><span className="font-bold text-ink">{position.ticker}</span><span className="text-muted">{position.detail}</span><span className="ml-auto whitespace-nowrap font-semibold tabular-nums text-ink">{formatCurrency(position.total)}</span></li>)}
          </ul>
        </div>
        <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">Todos os valores, percentuais e ativos mostrados neste painel são fictícios e servem apenas como demonstração.</p>
      </div>

      <div className="absolute -bottom-7 -left-3 z-10 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 pr-5 shadow-xl sm:-left-8" aria-hidden="true">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-500" />
        <div className="text-sm"><p className="font-bold">Compra registrada</p><p className="text-muted">100 × MXRF11 por R$ 10,15</p></div>
      </div>
      <p className="mt-12 text-center text-xs text-muted lg:text-right">Exemplo ilustrativo; não representa dados de uma carteira real.</p>
    </div>
  );
}
