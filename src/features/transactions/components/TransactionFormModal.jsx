import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Alert, Button, Field, Modal, SelectField } from '@/components/ui';
import { AssetLogo, AssetSearch, TypeBadge } from '@/features/assets';
import { isAccountActive } from '@/features/accounts';
import { transactionService } from '../services/transactionService';
import { TRANSACTION_TYPES, parsePrice } from '../utils/transactions';
import { formatCurrency, todayISO } from '@/utils/format';
import { parseApiError } from '@/utils/errors';

const emptyForm = () => ({ accountId: '', type: 'BUYING', quantity: '', unitPrice: '', transactionDate: todayISO() });

export default function TransactionFormModal({ open, accounts, onClose, onSaved }) {
  const activeAccounts = useMemo(() => accounts.filter(isAccountActive), [accounts]);
  const [form, setForm] = useState(emptyForm);
  const [asset, setAsset] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({ ...emptyForm(), accountId: activeAccounts.length === 1 ? String(activeAccounts[0].id) : '' });
    setAsset(null);
    setErrors({});
    setFormError('');
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const quantity = Number(form.quantity);
  const price = parsePrice(form.unitPrice);
  const total = quantity > 0 && price > 0 ? Math.round(quantity * price * 100) / 100 : null;

  function validate() {
    const errs = {};
    if (!asset) errs.assetId = 'Selecione o ativo.';
    if (!form.accountId) errs.accountId = 'Selecione a corretora.';
    if (!Number.isInteger(quantity) || quantity < 1) errs.quantity = 'Informe uma quantidade inteira maior que zero.';
    if (!(price > 0)) errs.unitPrice = 'Informe um preço maior que zero.';
    if (!form.transactionDate) errs.transactionDate = 'Informe a data da transação.';
    return errs;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await transactionService.create({
        accountId: Number(form.accountId),
        assetId: asset.id,
        type: form.type,
        quantity,
        unitPrice: price,
        transactionDate: form.transactionDate,
      });
      onSaved('Transação registrada.');
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nova transação" size="lg">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}

        <div>
          <p className="mb-1.5 text-sm font-medium">Ativo</p>
          {asset ? (
            <div className="flex items-center gap-3 rounded-lg border border-line p-3">
              <AssetLogo asset={asset} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">
                  <span className="font-bold text-brand-text">{asset.ticker}</span>
                  <span className="text-muted"> — </span>
                  <span className="font-semibold">{asset.name}</span>
                </p>
                <div className="mt-1"><TypeBadge type={asset.type} /></div>
              </div>
              <button type="button" onClick={() => setAsset(null)} aria-label="Trocar ativo" className="rounded-md p-1.5 text-muted hover:bg-soft hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <AssetSearch
              label="Ativo"
              placeholder="Digite o ticker (ex.: MXRF11)"
              clearOnSelect
              invalid={!!errors.assetId}
              onSelect={(a) => { setAsset(a); setErrors((er) => ({ ...er, assetId: undefined })); }}
            />
          )}
          {errors.assetId && <p className="mt-1.5 text-xs text-danger">{errors.assetId}</p>}
        </div>

        {activeAccounts.length === 0 ? (
          <Alert>
            Você precisa de uma corretora ativa para registrar transações.{' '}
            <Link to="/corretoras" className="font-semibold underline">Cadastrar corretora</Link>
          </Alert>
        ) : (
          <SelectField label="Corretora" value={form.accountId} onChange={set('accountId')} error={errors.accountId}>
            <option value="">Selecione…</option>
            {activeAccounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </SelectField>
        )}

        <div>
          <p className="mb-1.5 text-sm font-medium" id="tx-type-label">Tipo</p>
          <div role="radiogroup" aria-labelledby="tx-type-label" className="grid grid-cols-2 gap-2">
            {TRANSACTION_TYPES.map((t) => {
              const checked = form.type === t.value;
              const tone = t.value === 'BUYING'
                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-danger bg-danger/10 text-danger';
              return (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => setForm((f) => ({ ...f, type: t.value }))}
                  className={`h-11 rounded-lg border text-sm font-semibold transition-colors ${checked ? tone : 'border-line text-muted hover:bg-soft'}`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          {errors.type && <p className="mt-1.5 text-xs text-danger">{errors.type}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Quantidade"
            inputMode="numeric"
            value={form.quantity}
            onChange={(e) => { setForm((f) => ({ ...f, quantity: e.target.value.replace(/\D/g, '') })); setErrors((er) => ({ ...er, quantity: undefined })); }}
            error={errors.quantity}
            placeholder="100"
          />
          <Field
            label="Preço unitário (R$)"
            inputMode="decimal"
            value={form.unitPrice}
            onChange={(e) => { setForm((f) => ({ ...f, unitPrice: e.target.value.replace(/[^\d.,]/g, '') })); setErrors((er) => ({ ...er, unitPrice: undefined })); }}
            error={errors.unitPrice}
            placeholder="0,00"
          />
        </div>

        <Field label="Data da transação" type="date" value={form.transactionDate} onChange={set('transactionDate')} error={errors.transactionDate} />

        <div className="flex items-center justify-between rounded-lg bg-soft px-4 py-3 text-sm">
          <span className="text-muted">Valor total</span>
          <strong className="text-base">{total != null ? formatCurrency(total) : '—'}</strong>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={saving} disabled={activeAccounts.length === 0}>Registrar transação</Button>
        </div>
      </form>
    </Modal>
  );
}
