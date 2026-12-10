import { useAuth } from '@/context/AuthContext';
import CtaButton from './CtaButton';
import LinkButton from './LinkButton';

export default function FinalCta() {
  const { user } = useAuth();
  return (
    <section aria-labelledby="final-cta-title" className="relative isolate overflow-hidden bg-gradient-to-b from-sidebar-from to-sidebar-to text-white">
      <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-white/[0.06]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-12 -z-10 h-48 w-48 rounded-full bg-white/[0.06]" />
      <div className="relative mx-auto max-w-4xl px-5 py-16 text-center sm:px-8 sm:py-20 lg:py-28">
        <h2 id="final-cta-title" className="text-3xl font-extrabold tracking-tight sm:text-5xl">Comece a organizar seus investimentos</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/75">Cadastre corretoras, registre suas operações e consulte as posições disponíveis na sua carteira.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <CtaButton variant="light" size="lg" />
          {!user && <LinkButton to="/login" variant="outlineLight" size="lg">Já tenho conta</LinkButton>}
        </div>
      </div>
    </section>
  );
}
