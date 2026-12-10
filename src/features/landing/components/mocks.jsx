import { AssetLogo, TypeBadge } from '@/features/assets';
import { formatCurrency, formatDate } from '@/utils/format';

const frame = 'mx-auto w-full max-w-md rounded-2xl border border-line bg-surface shadow-[0_24px_60px_-28px_rgba(23,52,36,0.3)]';

function ExampleNotice() {
  return <p className="rounded-lg bg-soft px-3 py-2 text-xs font-semibold leading-relaxed text-brand-text">Exemplo ilustrativo. Os ativos e valores abaixo são fictícios.</p>;
}

function Block({ label, children }) {
  return <div><p className="mb-1.5 font-medium text-ink">{label}</p>{children}</div>;
}

function FakeField({ children }) {
  return <div className="flex h-11 items-center rounded-lg border border-line bg-surface px-3.5 text-ink">{children}</div>;
}

export function TransactionMock() {
  const exampleDate = formatDate('2026-12-09');
  return (
    <div role="img" aria-label={`Exemplo ilustrativo fictício do formulário de transação: ativo MXRF11, corretora Rico, compra de 100 cotas a ${formatCurrency(10.15)}, total de ${formatCurrency(1015)} em ${exampleDate}.`} className={`${frame} p-5 sm:p-6`}>
      <div className="mb-4"><ExampleNotice /></div>
      <p className="text-lg font-bold text-ink">Nova transação</p>
      <div className="mt-5 space-y-4 text-sm">
        <Block label="Ativo">
          <div className="flex items-center gap-3 rounded-lg border border-line p-3">
            <AssetLogo asset={{ ticker: 'MXRF11' }} />
            <div className="min-w-0 flex-1">
              <p className="truncate"><span className="font-bold text-brand-text">MXRF11</span><span className="text-muted"> — </span><span className="font-semibold text-ink">Maxi Renda FII</span></p>
              <div className="mt-1"><TypeBadge type="FIIs" /></div>
            </div>
          </div>
        </Block>
        <Block label="Corretora"><FakeField>Rico</FakeField></Block>
        <Block label="Tipo"><div className="grid grid-cols-2 gap-2"><span className="flex h-11 items-center justify-center rounded-lg border border-emerald-500 bg-emerald-500/10 font-semibold text-emerald-700 dark:text-emerald-300">Compra</span><span className="flex h-11 items-center justify-center rounded-lg border border-line font-semibold text-muted">Venda</span></div></Block>
        <div className="grid grid-cols-2 gap-4"><Block label="Quantidade"><FakeField>100</FakeField></Block><Block label="Preço unitário (R$)"><FakeField>10,15</FakeField></Block></div>
        <Block label="Data da transação"><FakeField>{exampleDate}</FakeField></Block>
        <div className="flex items-center justify-between rounded-lg bg-soft px-4 py-3"><span className="text-muted">Valor total</span><strong className="text-base text-ink">{formatCurrency(1015)}</strong></div>
      </div>
    </div>
  );
}

const ROWS = [
  { ticker: 'ITUB4', type: 'STOCK', qty: '150', avg: 30.2, total: 4530 },
  { ticker: 'PETR4', type: 'STOCK', qty: '200', avg: 36.5, total: 7300 },
  { ticker: 'MXRF11', type: 'FIIs', qty: '800', avg: 10.15, total: 8120 },
  { ticker: 'VGHF11', type: 'FIIs', qty: '171', avg: 6.11, total: 1044.81 },
];

export function PortfolioMock() {
  return (
    <div role="img" aria-label="Exemplo ilustrativo com posições e valores fictícios na tabela Minha carteira." className={`${frame} max-w-xl overflow-hidden`}>
      <div className="border-b border-line p-4"><ExampleNotice /></div>
      <div aria-hidden="true" className="flex flex-wrap gap-2 border-b border-line p-4 text-sm"><span className="rounded-lg border border-line px-3.5 py-2 text-muted">Todas as corretoras</span><span className="rounded-lg border border-line px-3.5 py-2 text-muted">Todos os tipos</span></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead><tr className="border-b border-line text-muted"><th className="px-4 py-3 font-medium">Ativo</th><th className="px-4 py-3 text-right font-medium">Qtd.</th><th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Preço médio</th><th className="px-4 py-3 text-right font-medium">Total investido</th></tr></thead>
          <tbody>
            {ROWS.map((row) => <tr key={row.ticker} className="border-b border-line last:border-0"><td className="px-4 py-3"><div className="flex items-center gap-3"><AssetLogo asset={{ ticker: row.ticker }} size="sm" /><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="font-bold text-brand-text">{row.ticker}</span><TypeBadge type={row.type} /></div></div></td><td className="px-4 py-3 text-right tabular-nums text-ink">{row.qty}</td><td className="hidden px-4 py-3 text-right tabular-nums text-ink sm:table-cell">{formatCurrency(row.avg)}</td><td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-ink">{formatCurrency(row.total)}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
