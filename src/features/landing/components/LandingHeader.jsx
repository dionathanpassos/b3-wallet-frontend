import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo, ThemeToggle } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { NAV } from '../content';
import CtaButton from './CtaButton';
import LinkButton from './LinkButton';

export default function LandingHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const firstLink = useRef(null);
  const close = () => setOpen(false);
  const closeAndFocusSection = (href) => {
    close();
    const section = document.getElementById(href.slice(1));
    window.requestAnimationFrame(() => section?.querySelector('h2')?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!open) return undefined;
    firstLink.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        close();
        menuButton.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" aria-label="InvestTrack, página inicial" onClick={close} className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"><Logo /></Link>

        <nav aria-label="Seções da página" className="hidden items-center gap-8 text-sm font-medium text-muted lg:flex">
          {NAV.map(({ href, label }) => <a key={href} href={href} className="transition-colors hover:text-ink">{label}</a>)}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 sm:flex">
            {!user && <LinkButton to="/login" variant="secondary">Entrar</LinkButton>}
            <CtaButton />
          </div>
          <button
            ref={menuButton}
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
        <div id="landing-mobile-menu" className="border-t border-line bg-canvas px-5 pb-5 pt-2 shadow-lg lg:hidden">
          <nav aria-label="Seções da página" className="flex flex-col">
            {NAV.map(({ href, label }, index) => <a key={href} ref={index === 0 ? firstLink : undefined} href={href} onClick={() => closeAndFocusSection(href)} className="border-b border-line py-3.5 text-base font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">{label}</a>)}
          </nav>
          <div className="mt-4 flex gap-2 sm:hidden">
            {!user && <LinkButton to="/login" variant="secondary" className="flex-1" onClick={close}>Entrar</LinkButton>}
            <CtaButton className="flex-1" />
          </div>
        </div>
      )}
    </header>
  );
}
