import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight, BarChart3, Briefcase, ChevronDown, EyeOff, Landmark, Menu, Search, X } from 'lucide-react';
import { Logo, ThemeToggle } from '@/components/ui';
import LandingPreview from '../components/LandingPreview';

const benefits = [
  {
    icon: Landmark,
    title: 'Corretoras organizadas',
    text: 'Cadastre suas corretoras e acompanhe as posições associadas a cada uma.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Operações registradas',
    text: 'Registre compras e vendas de ações e FIIs para manter seu histórico em ordem.',
  },
  {
    icon: BarChart3,
    title: 'Posições e resultados',
    text: 'Consulte as posições e os resultados informados pela plataforma.',
  },
];

const steps = [
  { number: '01', title: 'Cadastre suas corretoras', text: 'Organize as corretoras que usa para acompanhar seus investimentos.' },
  { number: '02', title: 'Registre suas operações', text: 'Adicione compras e vendas de ações e FIIs ao seu histórico.' },
  { number: '03', title: 'Acompanhe sua carteira', text: 'Consulte posições por ativo e corretora, com os valores disponibilizados.' },
];

const resources = [
  {
    icon: Briefcase,
    title: 'Posições por ativo e corretora',
    text: 'Veja quantidade, preço médio e valores de mercado apresentados pela API.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Histórico de transações',
    text: 'Consulte compras e vendas com filtros por corretora, ativo, tipo e período.',
  },
  {
    icon: Search,
    title: 'Catálogo de ações e FIIs',
    text: 'Pesquise ativos disponíveis e consulte os detalhes cadastrados.',
  },
  {
    icon: EyeOff,
    title: 'Privacidade visual',
    text: 'Oculte os valores do resumo da carteira quando preferir.',
  },
];

const questions = [
  {
    question: 'Quais investimentos posso acompanhar?',
    answer: 'O catálogo e os fluxos atuais da plataforma contemplam ações e fundos imobiliários (FIIs).',
  },
  {
    question: 'Como começo a organizar minha carteira?',
    answer: 'Crie sua conta, cadastre as corretoras e registre as compras e vendas que deseja acompanhar.',
  },
  {
    question: 'Quais dados aparecem nas posições?',
    answer: 'A carteira pode exibir quantidade, preço médio, preço atual, valor de mercado, resultado e rentabilidade conforme os campos fornecidos pela API.',
  },
];

const primaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const secondaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

function FeatureCard({ icon: Icon, title, text }) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-7">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand-text"><Icon className="h-6 w-6" aria-hidden="true" /></span>
      <h3 className="mt-5 text-lg font-bold tracking-tight text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
    </article>
  );
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openQuestion, setOpenQuestion] = useState(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen scroll-smooth bg-canvas text-ink motion-reduce:scroll-auto">
      <a href="#conteudo-principal" className="sr-only z-[100] rounded-lg bg-surface px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-brand">
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur">
        <div className="relative mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="InvestTrack, página inicial" onClick={closeMenu} className="shrink-0 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
            <Logo />
          </Link>

          <nav aria-label="Navegação principal" className="hidden items-center gap-7 md:flex">
            <a href="#plataforma" className="text-sm font-semibold text-muted transition-colors hover:text-ink">Plataforma</a>
            <a href="#recursos" className="text-sm font-semibold text-muted transition-colors hover:text-ink">Recursos</a>
            <a href="#perguntas" className="text-sm font-semibold text-muted transition-colors hover:text-ink">Perguntas</a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <div className="hidden items-center gap-2 sm:flex md:flex">
              <Link to="/login" className={`${secondaryButton} min-h-10 px-4 py-2`}>Entrar</Link>
              <Link to="/cadastro" className={`${primaryButton} min-h-10 px-4 py-2`}>Criar conta</Link>
            </div>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="rounded-lg border border-line bg-surface p-2.5 text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:hidden"
            >
              {menuOpen ? <X className="h-[18px] w-[18px]" aria-hidden="true" /> : <Menu className="h-[18px] w-[18px]" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav id="mobile-navigation" aria-label="Navegação para dispositivos móveis" className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-3 top-[calc(100%+0.5rem)] flex-col gap-1 rounded-2xl border border-line bg-surface p-3 shadow-xl md:hidden`}>
          <a href="#plataforma" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold text-ink hover:bg-soft">Plataforma</a>
          <a href="#recursos" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold text-ink hover:bg-soft">Recursos</a>
          <a href="#perguntas" onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-semibold text-ink hover:bg-soft">Perguntas</a>
          <div className="mt-1 grid grid-cols-2 gap-2 border-t border-line pt-3">
            <Link to="/login" onClick={closeMenu} className={secondaryButton}>Entrar</Link>
            <Link to="/cadastro" onClick={closeMenu} className={primaryButton}>Criar conta</Link>
          </div>
        </nav>
      </header>

      <main id="conteudo-principal" tabIndex="-1" className="outline-none">
        <section id="plataforma" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-gradient-to-br from-canvas via-soft/50 to-canvas">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-8 -z-10 h-72 w-72 rounded-full bg-brand/10 blur-3xl sm:right-0 sm:h-96 sm:w-96" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="inline-flex rounded-full border border-line bg-soft px-4 py-2 text-xs font-extrabold tracking-[0.1em] text-brand-text sm:text-sm">
                AÇÕES E FIIs, EM UM SÓ LUGAR
              </p>
              <h1 id="hero-title" className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl xl:text-6xl">
                Organize seus investimentos. Entenda sua carteira.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Registre suas operações em ações e FIIs, organize por corretora e acompanhe suas posições e resultados com clareza.
              </p>
              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link to="/cadastro" className={primaryButton}>Criar conta <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                <a href="#recursos" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-brand-text underline decoration-brand/40 underline-offset-4 transition-colors hover:decoration-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                  Conhecer recursos
                </a>
              </div>
            </div>
            <div className="min-w-0 pt-4 sm:pt-6 lg:pt-8">
              <LandingPreview />
            </div>
          </div>
        </section>

        <section aria-labelledby="benefits-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-text">Feito para acompanhar sua rotina</p>
            <h2 id="benefits-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Tudo o que você precisa para acompanhar sua carteira</h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 sm:mt-10 sm:gap-5">
            {benefits.map((benefit) => <FeatureCard key={benefit.title} {...benefit} />)}
          </div>
        </section>

        <section aria-labelledby="steps-title" className="border-y border-line bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-text">Como funciona</p>
              <h2 id="steps-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Um começo simples, no seu ritmo</h2>
            </div>
            <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 sm:mt-10 sm:gap-5">
              {steps.map((step) => (
                <li key={step.number} className="rounded-2xl border border-line bg-canvas p-6 sm:p-7">
                  <span className="text-sm font-extrabold tracking-widest text-brand-text">{step.number}</span>
                  <h3 className="mt-4 text-lg font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="recursos" aria-labelledby="resources-title" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-text">Recursos da plataforma</p>
            <h2 id="resources-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Mais contexto para as decisões do dia a dia</h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-10">
            {resources.map((resource) => <FeatureCard key={resource.title} {...resource} />)}
          </div>
        </section>

        <section id="perguntas" aria-labelledby="faq-title" className="border-y border-line bg-surface scroll-mt-20">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-text">Perguntas frequentes</p>
            <h2 id="faq-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Antes de começar</h2>
            <div className="mt-8 divide-y divide-line border-y border-line">
              {questions.map(({ question, answer }, index) => {
                const expanded = openQuestion === index;
                const answerId = `faq-answer-${index}`;
                return (
                  <div key={question}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={answerId}
                        onClick={() => setOpenQuestion(expanded ? null : index)}
                        className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-base font-bold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-lg"
                      >
                        {question}
                        <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </button>
                    </h3>
                    <div id={answerId} hidden={!expanded} className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-muted sm:text-base">
                      {answer}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section aria-labelledby="final-cta-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="rounded-[1.75rem] border border-line bg-gradient-to-br from-soft to-surface px-6 py-10 text-center sm:px-10 sm:py-14">
            <h2 id="final-cta-title" className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Sua carteira merece mais contexto.</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">Comece organizando suas corretoras e registrando suas operações em ações e FIIs.</p>
            <Link to="/cadastro" className={`${primaryButton} mt-7`}>Criar conta <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Link to="/" aria-label="InvestTrack, página inicial" className="w-fit"><Logo /></Link>
          <nav aria-label="Acesso à conta" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link to="/login" className="text-muted hover:text-ink">Entrar</Link>
            <Link to="/cadastro" className="text-brand-text hover:underline">Criar conta</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
