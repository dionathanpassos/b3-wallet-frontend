import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight, BarChart3, Briefcase, Coins, FileText, Home, Landmark, LogOut, Menu, Settings, X,
} from 'lucide-react';
import { Logo, ThemeToggle } from '@/components/ui';
import { AssetSearch } from '@/features/assets';
import { useAuth } from '@/context/AuthContext';

const links = [
  { to: '/inicio', label: 'Início', icon: Home, end: true },
  { to: '/carteira', label: 'Minha carteira', icon: Briefcase },
  { to: '/corretoras', label: 'Corretoras', icon: Landmark },
  { to: '/ativos', label: 'Ativos', icon: BarChart3 },
  { to: '/transacoes', label: 'Transações', icon: ArrowLeftRight },
  { to: '/proventos', label: 'Proventos', icon: Coins },
];
const soon = [
  { label: 'Extratos', icon: FileText },
];

const itemBase = 'flex h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors';

function SoonItem({ icon: Icon, label }) {
  return (
    <div aria-disabled="true" className={`${itemBase} cursor-not-allowed text-white/45`}>
      <Icon className="h-5 w-5" />
      <span>{label}</span>
      <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px]">Em breve</span>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isWideTableRoute = pathname.startsWith('/transacoes') || pathname.startsWith('/proventos');

  useEffect(() => {
    if (!isWideTableRoute) return undefined;
    const previousOverflowX = document.documentElement.style.overflowX;
    document.documentElement.style.overflowX = 'hidden';
    return () => { document.documentElement.style.overflowX = previousOverflowX; };
  }, [isWideTableRoute]);

  const goToAsset = (asset) => navigate(`/ativos/${encodeURIComponent(asset.ticker)}`);

  let meta = { title: `Olá, ${user.firstName}!`, subtitle: 'Acompanhe o desempenho da sua carteira e do mercado.' };
  if (pathname.startsWith('/corretoras')) meta = { title: 'Corretoras', subtitle: 'Cadastre e gerencie onde estão seus investimentos.' };
  if (pathname.startsWith('/ativos')) meta = { title: 'Ativos', subtitle: 'Pesquise e consulte os ativos disponíveis.' };
  if (pathname.startsWith('/carteira')) meta = { title: 'Minha carteira', subtitle: 'Suas posições atuais por ativo e corretora.' };
  if (pathname.startsWith('/transacoes')) meta = { title: 'Transações', subtitle: 'Registre compras e vendas e acompanhe o histórico.' };
  if (pathname.startsWith('/proventos')) meta = { title: 'Proventos', subtitle: 'Registre e acompanhe os valores recebidos dos seus investimentos.' };

  return (
    <div className="min-h-screen">
      {open && <div className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-gradient-to-b from-sidebar-from to-sidebar-to px-3.5 py-6 text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8 flex items-center justify-between px-2">
          <Logo light />
          <button className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden" onClick={() => setOpen(false)} aria-label="Fechar menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Principal">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${itemBase} ${isActive ? 'bg-sidebar-active text-white' : 'text-white/85 hover:bg-white/10'}`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
          {soon.map((item) => <SoonItem key={item.label} {...item} />)}
          <div className="my-3 border-t border-white/15" />
          <SoonItem icon={Settings} label="Configurações" />
        </nav>
      </aside>

      <div className="lg:pl-60">
        <header className="flex items-start justify-between gap-4 px-4 pb-2 pt-6 sm:px-8">
          <div className="flex items-start gap-3">
            <button className="mt-0.5 rounded-lg border border-line bg-surface p-2 text-muted lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{meta.title}</h1>
              <p className="mt-0.5 text-sm text-muted">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <AssetSearch
              onSelect={goToAsset}
              clearOnSelect
              className="hidden w-72 xl:block"
              dropdownClassName="xl:left-auto xl:w-[28rem]"
            />
            <ThemeToggle />
            <div className="flex items-center gap-2.5 rounded-lg border border-line bg-surface py-1.5 pl-1.5 pr-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{user.initials}</span>
              <span className="hidden text-sm font-semibold sm:block">{user.fullName}</span>
            </div>
            <button onClick={logout} aria-label="Sair" title="Sair" className="rounded-lg border border-line bg-surface p-2.5 text-muted transition-colors hover:text-danger">
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        <div className="px-4 pt-2 sm:px-8 xl:hidden">
          <AssetSearch onSelect={goToAsset} clearOnSelect className="max-w-md" />
        </div>

        <main className={`min-w-0 px-4 pb-10 pt-4 sm:px-8 ${isWideTableRoute ? 'overflow-x-hidden' : ''}`}>
          <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-soft" aria-hidden="true" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
