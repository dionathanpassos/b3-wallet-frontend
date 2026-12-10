import { FEATURES } from '../content';

export default function Features() {
  return (
    <section id="recursos" aria-labelledby="features-title" className="scroll-mt-20 bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="features-title" tabIndex="-1" className="text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl">Tudo para controlar suas ações e FIIs</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
            Organize corretoras e operações em um só lugar e consulte os dados retornados para sua carteira.
          </p>
        </div>

        <ul className="divide-y divide-line border-y border-line">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-5 py-6 sm:py-7">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft text-brand-text"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <div><h3 className="text-lg font-bold text-ink">{title}</h3><p className="mt-1.5 max-w-xl leading-relaxed text-muted">{text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
