import CtaButton from './CtaButton';
import HeroPreview from './HeroPreview';
import LinkButton from './LinkButton';

export default function Hero() {
  return (
    <section id="plataforma" aria-labelledby="landing-title" className="relative isolate overflow-hidden">
      <span aria-hidden="true" className="pointer-events-none absolute -right-32 top-8 -z-10 h-[32rem] w-[32rem] rounded-full bg-brand/[0.07]" />
      <span aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-0 -z-10 h-40 w-40 rounded-full bg-brand/10" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pb-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 lg:pb-28 lg:pt-20">
        <div>
          <h1 id="landing-title" className="text-[2.5rem] font-extrabold leading-[1.05] tracking-tighter sm:text-6xl lg:text-[4rem]">
            Organize seus investimentos. Entenda sua carteira.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
           Registre suas operações em ações e FIIs, organize por corretora e acompanhe suas posições e resultados com clareza.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <CtaButton size="lg" />
            <a href="#como-funciona" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-brand-text underline decoration-brand/40 underline-offset-4 transition-colors hover:decoration-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              Ver como funciona
            </a>
          </div>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">Você registra suas compras e vendas manualmente para acompanhar seus próprios registros.</p>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}
