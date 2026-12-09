import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import { FEATURES, FAQ, ROADMAP, SHOWCASES, STEPS, TERMS } from '../content';
import LandingPreview from './LandingPreview';

const buttonPrimary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
export function LandingHero() {
  return (
    <section id="plataforma" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-gradient-to-br from-canvas via-soft/60 to-canvas">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-10 -z-10 h-72 w-72 rounded-full bg-brand/10 blur-3xl sm:right-0 sm:h-96 sm:w-96" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:py-24">
        <div className="max-w-2xl">
          <p className="inline-flex rounded-full border border-line bg-soft px-4 py-2 text-xs font-extrabold tracking-[0.1em] text-brand-text sm:text-sm">AÇÕES E FIIs, EM UM SÓ LUGAR</p>
          <h1 id="hero-title" className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl xl:text-6xl">Saiba exatamente o que você tem, onde está e quanto rendeu.</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Registre compras e vendas de ações e FIIs, organize por corretora e acompanhe as posições e os resultados fornecidos pela plataforma.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link to="/cadastro" className={buttonPrimary}>Criar conta <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <a href="#recursos" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-brand-text underline decoration-brand/40 underline-offset-4 transition-colors hover:decoration-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Conhecer recursos</a>
          </div>
          <p className="mt-5 text-sm text-muted">Acompanhe seus próprios registros em um só lugar.</p>
        </div>
        <div className="min-w-0 pt-4 sm:pt-6 lg:pt-8"><LandingPreview /></div>
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, text, id }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-text">{eyebrow}</p>}
      <h2 id={id} className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{text}</p>}
    </div>
  );
}

export function FeatureSection() {
  return (
    <section id="recursos" aria-labelledby="resources-title" className="scroll-mt-20 bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="resources-title" eyebrow="Recursos disponíveis" title="Acompanhe sua carteira com mais contexto" text="Organize suas corretoras e registros e consulte as posições de ações e FIIs." />
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 py-6 sm:gap-5 sm:py-7">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-brand-text"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <div><h3 className="text-lg font-bold text-ink">{title}</h3><p className="mt-1.5 max-w-xl leading-relaxed text-muted">{text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section id="como-funciona" aria-labelledby="steps-title" className="scroll-mt-20 bg-gradient-to-b from-sidebar-from to-sidebar-to text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20 lg:py-28">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">Como funciona</p>
        <h2 id="steps-title" className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Do cadastro à consulta da carteira</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10 lg:mt-14">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-lg font-bold">0{index + 1}</span>
              {index < STEPS.length - 1 && <span aria-hidden="true" className="absolute -right-6 left-14 top-5 hidden h-px bg-white/25 md:block" />}
              <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-white/75">{step.text}</p>
            </li>
          ))}
        </ol>
        <Link to="/cadastro" className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-text transition-colors hover:bg-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Começar agora <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

function ShowcasePreview({ type }) {
  if (type === 'transaction') {
    return (
      <div role="img" aria-label="Prévia conceitual do formulário de transação, sem valores ou registros reais" className="rounded-2xl border border-line bg-surface p-4 shadow-xl sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-brand-text">Prévia conceitual</p><h3 className="mt-1 text-lg font-bold text-ink">Nova transação</h3></div>
          <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-muted">Sem dados reais</span>
        </div>
        <div aria-hidden="true" className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><p className="mb-2 text-xs font-semibold text-muted">Ativo</p><div className="h-11 rounded-lg border border-line bg-canvas" /></div>
          <div><p className="mb-2 text-xs font-semibold text-muted">Corretora</p><div className="h-11 rounded-lg border border-line bg-canvas" /></div>
          <div><p className="mb-2 text-xs font-semibold text-muted">Tipo</p><div className="h-11 rounded-lg border border-line bg-canvas" /></div>
          <div><p className="mb-2 text-xs font-semibold text-muted">Quantidade</p><div className="h-11 rounded-lg border border-line bg-canvas" /></div>
          <div><p className="mb-2 text-xs font-semibold text-muted">Preço unitário</p><div className="h-11 rounded-lg border border-line bg-canvas" /></div>
        </div>
        <div className="mt-5 flex justify-end"><span className="rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white">Registrar transação</span></div>
      </div>
    );
  }

  return (
    <div role="img" aria-label="Prévia conceitual da tabela de carteira, sem ativos ou valores reais" className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-brand-text">Prévia conceitual</p><h3 className="mt-1 text-lg font-bold text-ink">Minha carteira</h3></div>
        <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-muted">Sem dados reais</span>
      </div>
      <div className="overflow-x-auto p-3 sm:p-5">
        <table className="w-full min-w-[34rem] text-left text-xs">
          <thead><tr className="border-b border-line text-muted"><th className="px-3 py-3 font-semibold">Ativo</th><th className="px-3 py-3 text-right font-semibold">Quantidade</th><th className="px-3 py-3 text-right font-semibold">Preço médio</th><th className="px-3 py-3 text-right font-semibold">Resultado</th></tr></thead>
          <tbody aria-hidden="true">
            {[0, 1, 2].map((row) => <tr key={row} className="border-b border-line last:border-0"><td className="px-3 py-4"><div className="h-3 w-24 rounded bg-soft" /><div className="mt-2 h-2 w-32 rounded bg-soft/70" /></td><td className="px-3 py-4"><div className="ml-auto h-3 w-10 rounded bg-soft" /></td><td className="px-3 py-4"><div className="ml-auto h-3 w-14 rounded bg-soft" /></td><td className="px-3 py-4"><div className="ml-auto h-3 w-14 rounded bg-soft" /></td></tr>)}
          </tbody>
        </table>
      </div>
      <p className="border-t border-line px-4 py-3 text-xs text-muted sm:px-5">Campos mostrados conforme os dados disponibilizados pela API.</p>
    </div>
  );
}

export function ShowcaseSection() {
  return (
    <section aria-label="Exemplos da plataforma" className="bg-canvas">
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-8 sm:py-20 lg:space-y-24 lg:py-28">
        {SHOWCASES.map((showcase, index) => (
          <article key={showcase.id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div className={index % 2 ? 'lg:order-2' : ''}>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-text">{showcase.eyebrow}</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{showcase.title}</h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">{showcase.text}</p>
              <ul className="mt-6 space-y-3">
                {showcase.points.map((point) => <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-ink sm:text-base"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-text" aria-hidden="true" /><span>{point}</span></li>)}
              </ul>
            </div>
            <div className={index % 2 ? 'lg:order-1' : ''}><ShowcasePreview type={showcase.visual} /></div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function GlossarySection() {
  return (
    <section id="numeros" aria-labelledby="numbers-title" className="scroll-mt-20 bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20 lg:py-28">
        <SectionHeading id="numbers-title" eyebrow="Sem jargão" title="Entenda os números da carteira" text="Os valores abaixo são apresentados conforme os campos que a API fornece para cada posição." />
        <dl className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:mt-14">
          {TERMS.map(({ term, text }) => <div key={term} className="border-t border-line pt-5"><dt className="text-lg font-bold text-ink">{term}</dt><dd className="mt-2 max-w-lg leading-relaxed text-muted">{text}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}

export function RoadmapSection() {
  return (
    <section aria-labelledby="roadmap-title" className="bg-canvas">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20 lg:py-24">
        <SectionHeading id="roadmap-title" eyebrow="Em desenvolvimento" title="O produto continua evoluindo" text="Estes recursos ainda não estão disponíveis na plataforma." />
        <ul className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP.map(({ title, text }) => <li key={title} className="border-t-2 border-dashed border-line pt-5"><span className="inline-flex rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-brand-text">Em breve</span><h3 className="mt-3 text-lg font-bold text-ink">{title}</h3><p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p></li>)}
        </ul>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section id="perguntas" aria-labelledby="faq-title" className="scroll-mt-20 bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16 lg:py-28">
        <div><SectionHeading id="faq-title" eyebrow="Perguntas frequentes" title="Antes de começar" text="Respostas diretas sobre os recursos disponíveis hoje." /></div>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map(({ question, answer }) => <details key={question} className="group py-5"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold text-ink marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand sm:text-lg [&::-webkit-details-marker]:hidden">{question}<ChevronRight className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-90" aria-hidden="true" /></summary><p className="max-w-prose pb-1 pr-8 pt-3 leading-relaxed text-muted">{answer}</p></details>)}
        </div>
      </div>
    </section>
  );
}

export function FinalCallToAction() {
  return (
    <section aria-labelledby="final-cta-title" className="relative isolate overflow-hidden bg-gradient-to-b from-sidebar-from to-sidebar-to text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-white/[0.06]" />
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-8 sm:py-20 lg:py-28">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">InvestTrack</p>
        <h2 id="final-cta-title" className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">Organize seus registros. Consulte sua carteira.</h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">Crie sua conta para começar a cadastrar corretoras e acompanhar suas operações.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/cadastro" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-text transition-colors hover:bg-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Criar conta <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link><Link to="/login" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/30 bg-transparent px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Já tenho conta</Link></div>
      </div>
    </section>
  );
}
