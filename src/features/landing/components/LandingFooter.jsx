import { Link } from 'react-router-dom';
import { Logo } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { NAVIGATION } from '../content';

export default function LandingFooter() {
  const { user } = useAuth();
  const linkClass = 'text-sm text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link to="/" aria-label="InvestTrack, página inicial" className="inline-flex rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"><Logo /></Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">Uma plataforma para organizar corretoras, registrar operações e consultar posições de ações e FIIs.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-3 sm:gap-x-16">
            <nav aria-label="Seções no rodapé" className="flex flex-col gap-3">
              {NAVIGATION.map(({ href, label }) => <a key={href} href={href} className={linkClass}>{label}</a>)}
            </nav>
            <nav aria-label="Acesso no rodapé" className="flex flex-col gap-3">
              {user ? <Link to="/inicio" className={linkClass}>Abrir plataforma</Link> : <><Link to="/login" className={linkClass}>Entrar</Link><Link to="/cadastro" className={linkClass}>Criar conta</Link></>}
            </nav>
          </div>
        </div>
        <p className="mt-9 border-t border-line pt-5 text-xs leading-relaxed text-muted">
          O InvestTrack organiza registros e apresenta informações retornadas pela API. Não executa operações nem oferece recomendações de investimento. As prévias visuais desta página são conceituais e não representam dados reais.
        </p>
      </div>
    </footer>
  );
}
