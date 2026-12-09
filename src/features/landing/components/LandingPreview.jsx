import { ArrowLeftRight, BarChart3, Briefcase, Home, Landmark } from 'lucide-react';

const previewLinks = [
  { label: 'Início', icon: Home },
  { label: 'Minha carteira', icon: Briefcase },
  { label: 'Corretoras', icon: Landmark },
  { label: 'Ativos', icon: BarChart3 },
  { label: 'Transações', icon: ArrowLeftRight },
];

const metrics = ['Patrimônio total', 'Total investido', 'Resultado', 'Rentabilidade'];

export default function LandingPreview() {
  return (
    <div
      role="img"
      aria-label="Prévia conceitual da plataforma InvestTrack. Os valores estão ocultos e o gráfico é apenas ilustrativo, sem dados reais."
      className="relative mx-auto w-full max-w-2xl"
    >
      <div aria-hidden="true" className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-soft/80 blur-2xl sm:-inset-8" />
      <div aria-hidden="true" className="absolute -top-5 right-3 z-10 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-brand-text shadow-lg sm:-top-6 sm:right-7 sm:px-5 sm:text-base">
        Sua carteira, em contexto
      </div>

      <div aria-hidden="true" className="overflow-hidden rounded-[1.4rem] border border-line bg-surface p-2 shadow-[0_28px_70px_-30px_rgba(12,45,26,0.35)] sm:rounded-[1.8rem] sm:p-3">
        <div className="grid min-h-[18rem] grid-cols-[4.4rem_minmax(0,1fr)] overflow-hidden rounded-[1rem] border border-line bg-canvas sm:min-h-[20rem] sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:rounded-[1.3rem]">
          <aside className="flex flex-col gap-5 bg-gradient-to-b from-sidebar-from to-sidebar-to px-2 py-4 text-white sm:gap-7 sm:px-3 sm:py-5">
            <div className="truncate text-center text-xs font-extrabold sm:text-left sm:text-sm">InvestTrack</div>
            <div className="flex flex-col gap-1.5">
              {previewLinks.map(({ label, icon: Icon }, index) => (
                <div key={label} className={`flex min-h-9 items-center justify-center gap-2 rounded-lg px-1 text-white/80 sm:justify-start sm:px-2 ${index === 1 ? 'bg-sidebar-active text-white' : ''}`}>
                  <Icon className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" />
                  <span className="hidden truncate text-[11px] font-medium sm:inline">{label}</span>
                </div>
              ))}
            </div>
          </aside>

          <div className="min-w-0 p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
              <h2 className="text-sm font-extrabold text-ink sm:text-lg">Resumo da carteira</h2>
              <span className="rounded-full bg-soft px-2.5 py-1 text-[9px] font-bold text-brand-text sm:text-[10px]">Prévia ilustrativa</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 lg:grid-cols-4 sm:gap-2.5">
              {metrics.map((metric) => (
                <div key={metric} className="rounded-xl border border-line bg-surface p-2.5 sm:p-3">
                  <p className="truncate text-[9px] font-medium text-muted sm:text-[10px]">{metric}</p>
                  <p className="mt-2 text-sm font-bold tracking-[0.14em] text-ink sm:text-base">••••••</p>
                </div>
              ))}
            </div>

            <div className="mt-2.5 rounded-xl border border-line bg-surface p-2.5 sm:mt-3 sm:p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="rounded-full bg-soft px-2.5 py-1 text-[9px] font-semibold text-brand-text sm:text-[10px]">Visual conceitual</span>
                <span className="text-[9px] text-muted sm:text-[10px]">Sem dados reais</span>
              </div>
              <svg viewBox="0 0 520 132" preserveAspectRatio="none" className="h-20 w-full sm:h-28" aria-hidden="true">
                <defs>
                  <linearGradient id="landing-chart-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="rgb(var(--chart-3))" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="rgb(var(--chart-3))" stopOpacity="0.04" />
                  </linearGradient>
                </defs>
                <path d="M0 112 C34 102 38 79 72 84 S110 94 142 71 S184 85 214 54 S260 43 292 61 S334 72 366 43 S405 52 436 31 S482 28 520 8 V132 H0 Z" fill="url(#landing-chart-fill)" />
                <path d="M0 112 C34 102 38 79 72 84 S110 94 142 71 S184 85 214 54 S260 43 292 61 S334 72 366 43 S405 52 436 31 S482 28 520 8" fill="none" stroke="rgb(var(--chart-2))" strokeLinecap="round" strokeWidth="3" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
