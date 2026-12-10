import { Plus } from 'lucide-react';
import { FAQ } from '../content';

export default function Faq() {
  return (
    <section id="perguntas" aria-labelledby="faq-title" className="scroll-mt-20 bg-surface">
      <div className="mx-auto grid max-w-7xl gap-9 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20 lg:py-28">
        <div>
          <h2 id="faq-title" tabIndex="-1" className="text-3xl font-extrabold tracking-tight text-ink focus:outline-none sm:text-4xl">Perguntas frequentes</h2>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-muted">O que o InvestTrack faz e quais recursos ainda não estão disponíveis.</p>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {FAQ.map(({ q, a }) => <details key={q} className="group py-5"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-6 text-base font-semibold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-lg [&::-webkit-details-marker]:hidden">{q}<Plus className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-45" aria-hidden="true" /></summary><p className="mt-3 max-w-prose leading-relaxed text-muted">{a}</p></details>)}
        </div>
      </div>
    </section>
  );
}
