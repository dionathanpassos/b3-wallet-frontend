import { NavLink, useLocation } from 'react-router-dom';
import { LogoMark, ThemeToggle } from '@/components/ui';

const tab = ({ isActive }) =>
  `flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
    isActive ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
  }`;

export default function AuthShell({ title, subtitle, note, children }) {
  const { state } = useLocation();
  const keep = { from: state?.from }; // preserva a rota de destino ao alternar entre as abas

  return (
    <div className="relative min-h-screen bg-canvas">
      <div className="absolute right-4 top-4 z-10"><ThemeToggle /></div>

      <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-10">
        <main className="flex justify-center lg:justify-end lg:pr-8">
          <div className="w-full max-w-[28rem] rounded-3xl border border-line bg-surface p-8 shadow-[0_24px_60px_-24px_rgba(11,27,63,0.2)] sm:p-10">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft">
              <LogoMark size={22} />
            </span>

            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-text">InvestTrack</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>

            <nav aria-label="Acesso" className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1">
              <NavLink to="/login" state={keep} className={tab}>Entrar</NavLink>
              <NavLink to="/cadastro" state={keep} className={tab}>Criar conta</NavLink>
            </nav>

            <div className="mt-6">{children}</div>
            <p className="mt-6 border-t border-line pt-5 text-center text-xs text-muted">{note}</p>
          </div>
        </main>

        <aside className="relative hidden lg:block">
          <div className="relative mx-auto w-full max-w-xl py-24">
            <span aria-hidden="true" className="pointer-events-none absolute -top-2 right-2 h-56 w-56 rounded-full bg-brand/10" />
            <span aria-hidden="true" className="pointer-events-none absolute -left-12 bottom-6 h-32 w-32 rounded-full bg-brand/15" />
            <p className="relative text-6xl font-bold leading-[1.05] tracking-tighter xl:text-7xl">
              Invista com<br />
              <span className="text-brand-text/70">intenção.</span>
            </p>
            <div aria-hidden="true" className="relative mt-24 h-px bg-line" />
          </div>
        </aside>
      </div>
    </div>
  );
}
