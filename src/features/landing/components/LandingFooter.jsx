import { Link } from 'react-router-dom';
import { Logo } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { NAV } from '../content';

export default function LandingFooter() {
  const { user } = useAuth();
  const linkClass = 'text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <Link to="/" aria-label="InvestTrack, página inicial" className="inline-flex rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"><Logo /></Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">Controle e acompanhamento de investimentos em ações e FIIs, com registros organizados por corretora.</p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm sm:gap-x-20">
            <nav aria-label="Seções no rodapé" className="flex flex-col gap-3">{NAV.map(({ href, label }) => <a key={href} href={href} className={linkClass}>{label}</a>)}</nav>
            <nav aria-label="Acesso no rodapé" className="flex flex-col gap-3">
              {user ? <Link to="/inicio" className={linkClass}>Abrir plataforma</Link> : <><Link to="/login" className={linkClass}>Entrar</Link><Link to="/cadastro" className={linkClass}>Criar conta</Link></>}
            </nav>
          </div>
        </div>

        <p className="mt-9 border-t border-line pt-5 text-xs leading-relaxed text-muted">
          O InvestTrack é uma ferramenta de registro e acompanhamento. Não executa operações nem oferece recomendações de investimento. As prévias desta página são conceituais e não representam dados reais.
        </p>
      </div>
    </footer>
  );
}
