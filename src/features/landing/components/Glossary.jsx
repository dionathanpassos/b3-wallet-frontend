import { TERMS } from '../content';

export default function Glossary() {
  return (
    <section id="numeros" aria-labelledby="numbers-title" className="scroll-mt-20 bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-28">
        <h2 id="numbers-title" tabIndex="-1" className="max-w-2xl text-3xl font-extrabold tracking-tight text-ink focus:outline-none sm:text-4xl">Cada número da sua carteira, explicado</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Entenda o que cada indicador representa. As fórmulas servem como referência; na carteira, os valores são apresentados conforme os dados fornecidos pela API.
        </p>

        <dl className="mt-10 grid gap-x-16 gap-y-9 sm:grid-cols-2 sm:gap-y-12 lg:mt-14">
          {TERMS.map(({ term, text, formula }) => <div key={term} className="border-t border-line pt-5 sm:pt-6"><dt className="text-xl font-bold text-ink">{term}</dt><dd className="mt-2 max-w-lg leading-relaxed text-muted">{text}</dd>{formula && <dd className="mt-4 inline-block rounded-lg bg-soft px-3.5 py-2 text-sm font-semibold text-brand-text">{formula}</dd>}</div>)}
        </dl>
      </div>
    </section>
  );
}
