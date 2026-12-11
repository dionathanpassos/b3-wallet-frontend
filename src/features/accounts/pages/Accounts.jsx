import { useEffect, useState } from 'react';
import { ArrowDownAZ, ArrowUpAZ, ChevronLeft, ChevronRight, Landmark, Pencil, Plus, Search } from 'lucide-react';
import { Alert, Button, StatusBadge } from '@/components/ui';
import AccountFormModal from '../components/AccountFormModal';
import { accountService, isAccountActive } from '../services/accountService';
import { useToast } from '@/context/ToastContext';
import { parseApiError } from '@/utils/errors';

const PAGE_SIZE = 10;

export default function Accounts() {
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Busca com debounce
  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(0); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    accountService
      .list({ name: query || undefined, page, size: PAGE_SIZE, sort: `name,${sortDir}` }, controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
        setError(parseApiError(err).message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, page, sortDir, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);
  const items = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;

  function openCreate() { setEditing(null); setFormOpen(true); }
  function openEdit(account) { setEditing(account); setFormOpen(true); }

  function onSaved(message) {
    setFormOpen(false);
    toast(message);
    reload();
  }

  async function changeStatus(account, activate) {
    const previousStatus = isAccountActive(account);
    setData((current) => current && ({
      ...current,
      content: current.content.map((item) => item.id === account.id
        ? { ...item, active: activate, status: activate ? 'ACTIVE' : 'INACTIVE' }
        : item),
    }));
    setBusyId(account.id);
    try {
      if (activate) await accountService.activate(account.id);
      else await accountService.deactivate(account.id);
      toast(activate ? 'Corretora ativada.' : 'Corretora desativada.');
    } catch (err) {
      setData((current) => current && ({
        ...current,
        content: current.content.map((item) => item.id === account.id
          ? { ...item, active: previousStatus, status: previousStatus ? 'ACTIVE' : 'INACTIVE' }
          : item),
      }));
      toast(parseApiError(err).message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  const isEmpty = !loading && !error && items.length === 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome"
            aria-label="Buscar corretora por nome"
            className="h-11 w-full rounded-lg border border-line bg-surface pl-10 pr-3.5 text-sm outline-none placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/25"
          />
        </div>
        <Button onClick={openCreate} className="h-11"><Plus className="h-4 w-4" />Nova corretora</Button>
      </div>

      {error && (
        <Alert>
          {error}{' '}
          <button onClick={reload} className="font-semibold underline">Tentar novamente</button>
        </Alert>
      )}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        {isEmpty ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-text">
              <Landmark className="h-7 w-7" />
            </span>
            <h2 className="text-lg font-bold">{query ? 'Nenhuma corretora encontrada' : 'Você ainda não tem corretoras'}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {query ? 'Tente buscar por outro nome.' : 'Cadastre onde ficam seus investimentos para começar a registrar ativos e transações.'}
            </p>
            {!query && <Button onClick={openCreate} className="mt-5"><Plus className="h-4 w-4" />Cadastrar corretora</Button>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="px-5 py-3.5 font-medium">
                    <button onClick={() => { setSortDir((d) => (d === 'asc' ? 'desc' : 'asc')); setPage(0); }} className="inline-flex items-center gap-1.5 hover:text-ink" aria-label="Alternar ordenação por nome">
                      Nome {sortDir === 'asc' ? <ArrowDownAZ className="h-4 w-4" /> : <ArrowUpAZ className="h-4 w-4" />}
                    </button>
                  </th>
                  <th className="hidden px-5 py-3.5 font-medium md:table-cell">Descrição</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Ações</th>
                </tr>
              </thead>
              <tbody className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
                {loading && items.length === 0 && [0, 1, 2].map((i) => (
                  <tr key={i} className="border-b border-line last:border-0">
                    <td colSpan={4} className="px-5 py-4"><div className="h-5 animate-pulse rounded bg-soft" /></td>
                  </tr>
                ))}
                {items.map((account) => {
                  const active = isAccountActive(account);
                  return (
                    <tr key={account.id} className="border-b border-line last:border-0">
                      <td className="px-5 py-4 font-semibold">{account.name}</td>
                      <td className="hidden px-5 py-4 text-muted md:table-cell">{account.description || '—'}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <StatusBadge active={active} />
                          <button
                            type="button"
                            role="switch"
                            aria-checked={active}
                            aria-label={`${active ? 'Desativar' : 'Ativar'} ${account.name}`}
                            title={`${active ? 'Desativar' : 'Ativar'} ${account.name}`}
                            disabled={busyId === account.id}
                            onClick={() => changeStatus(account, !active)}
                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-wait disabled:opacity-60 ${active ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
                          </button>
                          {busyId === account.id && <span className="text-xs text-muted">Salvando…</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openEdit(account)} aria-label={`Editar ${account.name}`} title="Editar" className="rounded-lg p-2 text-muted hover:bg-soft hover:text-ink">
                            <Pencil className="h-[18px] w-[18px]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 0 && (
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-muted">
            <span>Página {page + 1} de {totalPages} · {totalElements} {totalElements === 1 ? 'corretora' : 'corretoras'}</span>
            <div className="flex gap-1">
              <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} aria-label="Página anterior" className="rounded-lg border border-line p-2 hover:bg-soft disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)} aria-label="Próxima página" className="rounded-lg border border-line p-2 hover:bg-soft disabled:opacity-40">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      <AccountFormModal open={formOpen} account={editing} onClose={() => setFormOpen(false)} onSaved={onSaved} />

    </div>
  );
}
