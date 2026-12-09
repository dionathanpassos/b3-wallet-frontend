import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import AssetLogo from '../components/AssetLogo';
import TypeBadge from '../components/TypeBadge';
import { Alert } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { assetService } from '../services/assetService';
import { sectorLabel, subSectorLabel } from '../utils/assets';

export default function AssetDetail() {
  const { ticker } = useParams();
  const fetcher = useCallback((signal) => assetService.findByTicker(ticker, signal), [ticker]);
  const { data: asset, loading, error, reload } = useAsync(fetcher);

  const back = (
    <Link to="/ativos" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline">
      <ArrowLeft className="h-4 w-4" /> Voltar para ativos
    </Link>
  );

  if (loading) {
    return (
      <div aria-busy="true">
        {back}
        <div className="h-48 animate-pulse rounded-2xl bg-soft" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {back}
        <Alert>{error} <button onClick={reload} className="font-semibold underline">Tentar novamente</button></Alert>
      </div>
    );
  }

  if (!asset) {
    return (
      <div>
        {back}
        <div className="flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-16 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-text"><SearchX className="h-7 w-7" /></span>
          <h2 className="text-lg font-bold">Ativo não encontrado</h2>
          <p className="mt-1 text-sm text-muted">Não encontramos nenhum ativo com o ticker “{ticker}”.</p>
        </div>
      </div>
    );
  }

  const info = [
    ['Tipo', <TypeBadge key="t" type={asset.type} />],
    ['Bolsa', asset.exchange || 'Não informado'],
    ['Moeda', asset.currency || 'Não informado'],
    ['Setor', sectorLabel(asset.sector, 'Não informado')],
    ['Subsetor', subSectorLabel(asset.subSector, 'Não informado')],
    ['Situação', asset.active ? 'Ativo' : 'Inativo'],
  ];

  return (
    <div>
      {back}
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-5">
          <AssetLogo asset={asset} size="lg" />
          <div className="min-w-0">
            <h2 className="text-3xl font-extrabold tracking-tight">{asset.ticker}</h2>
            <p className="mt-1 text-sm text-muted">{asset.name}</p>
          </div>
        </div>

        <dl className="mt-8 grid gap-x-8 gap-y-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {info.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className="mt-4 text-sm text-muted">Cotação, histórico e proventos do ativo chegam nas próximas etapas.</p>
    </div>
  );
}
