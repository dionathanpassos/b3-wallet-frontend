import { ROADMAP } from '../content';

export default function Roadmap() {
  return (
    <section aria-labelledby="roadmap-title" className="bg-canvas">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-28">
        <h2 id="roadmap-title" className="max-w-2xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">O que vem a seguir</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">Estes recursos ainda não estão disponíveis na plataforma.</p>
        <ul className="mt-9 grid gap-8 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-10">
          {ROADMAP.map(({ title, text }) => <li key={title} className="border-t-2 border-dashed border-line pt-5"><span className="inline-flex rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-brand-text">Em breve</span><h3 className="mt-3 text-lg font-bold text-ink">{title}</h3><p className="mt-1.5 leading-relaxed text-muted">{text}</p></li>)}
        </ul>
      </div>
    </section>
  );
}
