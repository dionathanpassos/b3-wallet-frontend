import { CheckCircle2 } from 'lucide-react';
import { PortfolioMock, TransactionMock } from './mocks';

function Showcase({ title, text, points, visual, reverse = false }) {
  return (
    <article className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
      <div className={reverse ? 'lg:order-2' : ''}>
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h2>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">{text}</p>
        <ul className="mt-7 space-y-3.5">
          {points.map((point) => <li key={point} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-text" aria-hidden="true" /><span>{point}</span></li>)}
        </ul>
      </div>
      <div className={reverse ? 'lg:order-1' : ''}>{visual}</div>
    </article>
  );
}

export default function Showcases() {
  return (
    <section aria-label="O InvestTrack em uso" className="bg-canvas">
      <div className="mx-auto max-w-7xl space-y-20 px-5 py-16 sm:px-8 sm:py-20 lg:space-y-32 lg:py-28">
        <Showcase
          title="Registre uma operação em poucos passos"
          text="Escolha o ativo no catálogo e informe corretora, tipo, quantidade, preço e data. O valor total aparece antes de registrar."
          points={[
            'Registre compras ou vendas',
            'Selecione um ativo disponível no catálogo',
            'Consulte ou exclua operações registradas',
          ]}
          visual={<TransactionMock />}
        />
        <Showcase
          reverse
          title="Sua carteira, ativo por ativo"
          text="Consulte quantidade, preço médio, preço atual e totais apresentados para cada posição."
          points={[
            'Filtre por corretora e tipo de ativo',
            'Ordene por ativo ou por corretora',
            'Abra o detalhe do ativo a partir do ticker',
          ]}
          visual={<PortfolioMock />}
        />
      </div>
    </section>
  );
}
