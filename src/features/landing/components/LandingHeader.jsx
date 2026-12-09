import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo, ThemeToggle } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { NAVIGATION } from '../content';

const actionClass = 'inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

export default function LandingHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const firstLinkRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    firstLinkRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const close = () => setOpen(false);
  const accountPath = user ? '/inicio' : '/cadastro';
  const accountLabel = user ? 'Acessar plataforma' : 'Criar conta';

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link to="/" aria-label="InvestTrack, página inicial" onClick={close} className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
          <Logo />
        </Link>

        <nav aria-label="Seções da página" className="hidden items-center gap-7 text-sm font-semibold text-muted lg:flex">
          {NAVIGATION.map(({ href, label }) => <a key={href} href={href} className="transition-colors hover:text-ink">{label}</a>)}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 sm:flex">
            {!user && <Link to="/login" className={`${actionClass} border border-line bg-surface text-ink hover:bg-soft`}>Entrar</Link>}
            <Link to={accountPath} className={`${actionClass} bg-brand text-white hover:bg-brand/90`}>{accountLabel}</Link>
          </div>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="landing-mobile-menu"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            className="rounded-lg border border-line bg-surface p-2.5 text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
          >
            {open ? <X className="h-[18px] w-[18px]" aria-hidden="true" /> : <Menu className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="landing-mobile-menu" aria-label="Seções da página em dispositivos móveis" className="border-t border-line bg-surface px-4 pb-4 pt-2 shadow-lg lg:hidden">
          {NAVIGATION.map(({ href, label }, index) => (
            <a key={href} ref={index === 0 ? firstLinkRef : undefined} href={href} onClick={close} className="block min-h-12 rounded-lg px-3 py-3 text-sm font-semibold text-ink hover:bg-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">{label}</a>
          ))}
          <div className="mt-2 flex gap-2 border-t border-line pt-3 sm:hidden">
            {!user && <Link to="/login" onClick={close} className={`${actionClass} flex-1 border border-line bg-surface text-ink`}>Entrar</Link>}
            <Link to={accountPath} onClick={close} className={`${actionClass} flex-1 bg-brand text-white`}>{accountLabel}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
