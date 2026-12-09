import { Link } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import { Alert } from '@/components/ui';
import { formatCurrency, formatPercent, MASK } from '@/utils/format';

const CX = 110;
const CY = 110;
const OUTER = 104;
const INNER = 66;

const polar = (radius, theta) => [CX + radius * Math.cos(theta), CY - radius * Math.sin(theta)];

// Setor anelar entre os ângulos t1 > t2 (π = esquerda, 0 = direita)
function sector(t1, t2) {
  const [ox1, oy1] = polar(OUTER, t1);
  const [ox2, oy2] = polar(OUTER, t2);
  const [ix2, iy2] = polar(INNER, t2);
  const [ix1, iy1] = polar(INNER, t1);
  const large = t1 - t2 > Math.PI ? 1 : 0;
  return `M${ox1} ${oy1} A${OUTER} ${OUTER} 0 ${large} 1 ${ox2} ${oy2} L${ix2} ${iy2} A${INNER} ${INNER} 0 ${large} 0 ${ix1} ${iy1} Z`;
}

const color = (i) => `rgb(var(--chart-${(i % 6) + 1}))`;

function HalfDonut({ segments, total, hidden }) {
  let start = Math.PI;
  const paths = segments.map((s, i) => {
    const end = start - (s.amount / total) * Math.PI;
    const d = sector(start, end);
    start = end;
    return (
      <path key={s.category} d={d} fill={color(i)} stroke="rgb(var(--surface))" strokeWidth="3">
        <title>{`${s.category}: ${hidden ? MASK : formatCurrency(s.amount)}`}</title>
      </path>
    );
  });

  return (
    <div className="relative mx-auto w-full max-w-[300px]">
      <svg viewBox="0 0 220 114" className="w-full" role="img" aria-label="Distribuição do patrimônio por categoria">
        {paths}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="text-xl font-extrabold tracking-tight">{hidden ? MASK : formatCurrency(total)}</p>
        <p className="text-xs text-muted">Patrimônio total</p>
      </div>
    </div>
  );
}

export default function AllocationCard({ state, hidden }) {
  const { data, loading, error, reload } = state;
  const today = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  const segments = (data?.items ?? [])
    .filter((i) => Number(i.amount) > 0)
    .sort((a, b) => b.amount - a.amount);
  const total = segments.reduce((sum, s) => sum + Number(s.amount), 0);

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6" aria-label="Minha carteira">
      <h2 className="text-xl font-extrabold tracking-tight">Minha Carteira</h2>
      <p className="text-sm text-muted">{today}</p>

      <div className="mt-6">
        {loading && !data && (
          <div className="grid items-center gap-8 md:grid-cols-2" aria-busy="true">
            <div className="mx-auto h-32 w-full max-w-[300px] animate-pulse rounded-t-full bg-soft" />
            <div className="space-y-4">{[0, 1, 2].map((i) => <div key={i} className="h-5 animate-pulse rounded bg-soft" />)}</div>
          </div>
        )}

        {error && (
          <Alert>
            {error} <button onClick={reload} className="font-semibold underline">Tentar novamente</button>
          </Alert>
        )}

        {data && segments.length === 0 && (
          <div className="flex flex-col items-center py-8 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand-text"><Landmark className="h-6 w-6" /></span>
            <p className="font-bold">Sua carteira ainda está vazia</p>
            <p className="mt-1 max-w-xs text-sm text-muted">Cadastre uma corretora e registre suas primeiras transações para ver a distribuição aqui.</p>
            <Link to="/corretoras" className="mt-4 inline-flex h-10 items-center rounded-lg border border-brand px-4 text-sm font-semibold text-brand-text hover:bg-soft">Ir para corretoras</Link>
          </div>
        )}

        {data && segments.length > 0 && (
          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <HalfDonut segments={segments} total={total} hidden={hidden} />
            <ul className="space-y-3.5">
              {segments.map((s, i) => (
                <li key={s.category} className="grid grid-cols-[auto_1fr_auto_3.5rem] items-center gap-x-3 text-sm">
                  <span className="h-3.5 w-3.5 rounded-[3px]" style={{ background: color(i) }} aria-hidden="true" />
                  <span className="font-semibold">{s.category}</span>
                  <span className="text-right tabular-nums text-muted">{hidden ? MASK : formatCurrency(s.amount)}</span>
                  <span className="text-right font-semibold tabular-nums">{formatPercent((s.amount / total) * 100, { digits: 1 })}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
