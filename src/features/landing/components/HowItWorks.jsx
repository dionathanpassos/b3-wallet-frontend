import { STEPS } from '../content';
import CtaButton from './CtaButton';

export default function HowItWorks() {
  return (
    <section id="como-funciona" aria-labelledby="steps-title" className="scroll-mt-20 bg-gradient-to-b from-sidebar-from to-sidebar-to text-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-28">
        <h2 id="steps-title" tabIndex="-1" className="max-w-2xl text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl">Do cadastro ao acompanhamento em três passos</h2>

        <ol className="mt-10 grid gap-9 md:mt-14 md:grid-cols-3 md:gap-8">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="relative">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-lg font-bold">{index + 1}</span>
              {index < STEPS.length - 1 && <span aria-hidden="true" className="absolute -right-6 left-14 top-5 hidden h-px bg-white/25 md:block" />}
              <h3 className="mt-6 text-xl font-bold">{title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-white/75">{text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 lg:mt-14"><CtaButton variant="light" size="lg" /></div>
      </div>
    </section>
  );
}
