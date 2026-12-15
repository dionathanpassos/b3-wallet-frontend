import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Alert, Button, Field, Modal, SelectField } from '@/components/ui';
import { AssetLogo, AssetSearch, TypeBadge } from '@/features/assets';
import { isAccountActive } from '@/features/accounts';
import { formatCurrency, todayISO } from '@/utils/format';
import { parseApiError } from '@/utils/errors';
import { dividendService } from '../services/dividendService';

const TYPES = [
  { value: 'JCP', label: 'Juros sobre capital próprio' },
  { value: 'DIVIDEND', label: 'Dividendo' },
  { value: 'YIELD', label: 'Rendimento' },
];

const emptyForm = () => ({ accountId: '', type: '', quantity: '', unitAmount: '', paymentDate: todayISO() });
const parseDecimal = (value) => {
  if (!value) return NaN;
  const text = String(value).trim();
  return Number(text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text);
};
const assetCategory = (type) => {
  const normalized = String(type ?? '').toUpperCase();
  if (normalized === 'STOCK') return 'STOCK';
  if (normalized === 'FII' || normalized === 'FIIS') return 'FIIS';
  return null;
};
const allowedTypes = (asset) => {
  const category = assetCategory(asset?.type);
  if (category === 'STOCK') return TYPES.filter((type) => type.value !== 'YIELD');
  if (category === 'FIIS') return TYPES.filter((type) => type.value === 'YIELD');
  return TYPES;
};

function assetFromDividend(dividend) {
  if (!dividend) return null;
  return {
    id: dividend.assetId ?? dividend.asset?.id,
    ticker: dividend.ticker ?? dividend.assetTicker ?? dividend.asset?.ticker,
    name: dividend.assetName ?? dividend.asset?.name,
    logoUrl: dividend.logoUrl ?? dividend.asset?.logoUrl,
    type: dividend.assetType ?? dividend.asset?.type,
  };
}

export default function DividendFormModal({ open, accounts, accountsLoading, accountsError, onRetryAccounts, dividend, onClose, onSaved }) {
  const activeAccounts = useMemo(() => accounts.filter(isAccountActive), [accounts]);
  const [form, setForm] = useState(emptyForm);
  const [asset, setAsset] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const options = allowedTypes(asset);

  useEffect(() => {
    if (!open) return;
    const currentAsset = assetFromDividend(dividend);
    const defaultType = currentAsset?.type
      ? (assetCategory(currentAsset.type) === 'FIIS' ? 'YIELD' : 'DIVIDEND')
      : '';
    setAsset(currentAsset);
    setForm({
      ...emptyForm(),
      accountId: String(dividend?.accountId ?? (activeAccounts.length === 1 ? activeAccounts[0].id : '')),
      type: dividend?.type ?? defaultType,
      quantity: dividend?.quantity == null ? '' : String(dividend.quantity),
      unitAmount: dividend?.unitAmount == null ? '' : String(dividend.unitAmount),
      paymentDate: dividend?.paymentDate ?? todayISO(),
    });
    setErrors({});
    setFormError('');
  }, [open, dividend]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const quantity = parseDecimal(form.quantity);
  const unitAmount = parseDecimal(form.unitAmount);
  const totalAmount = quantity > 0 && unitAmount > 0 ? Number((quantity * unitAmount).toFixed(2)) : null;

  function validate() {
    const next = {};
    if (!asset?.id) next.assetId = 'Selecione o ativo.';
    if (!form.accountId || !activeAccounts.some((account) => String(account.id) === form.accountId)) next.accountId = 'Selecione uma corretora ativa.';
    if (!options.some((option) => option.value === form.type)) next.type = 'Selecione um tipo compatível com o ativo.';
    if (!(quantity > 0)) next.quantity = 'Informe uma quantidade maior que zero.';
    if (!(unitAmount > 0)) next.unitAmount = 'Informe um valor unitário maior que zero.';
    if (!form.paymentDate) next.paymentDate = 'Informe a data de pagamento.';
    return next;
  }

  async function submit(event) {
    event.preventDefault();
    const validation = validate();
    setErrors(validation);
    setFormError('');
    if (Object.keys(validation).length) return;

    setSaving(true);
    try {
      const payload = {
        accountId: Number(form.accountId),
        assetId: asset.id,
        type: form.type,
        quantity,
        unitAmount,
        totalAmount,
        paymentDate: form.paymentDate,
      };
      if (dividend?.id) await dividendService.update(dividend.id, payload);
      else await dividendService.create(payload);
      onSaved(dividend ? 'Provento atualizado.' : 'Provento registrado.');
    } catch (error) {
      const parsed = parseApiError(error);
      if (Object.keys(parsed.fieldErrors).length) setErrors(parsed.fieldErrors);
      else setFormError(parsed.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={dividend ? 'Editar provento' : 'Novo provento'} size="lg">
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}

        <div>
          <p className="mb-1.5 text-sm font-medium">Ativo</p>
          {asset ? (
            <div className="flex items-center gap-3 rounded-lg border border-line p-3">
              <AssetLogo asset={asset} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">
                  <span className="font-bold text-brand-text">{asset.ticker ?? `Ativo #${asset.id}`}</span>
                  {asset.name && <><span className="text-muted"> — </span><span className="font-semibold">{asset.name}</span></>}
                </p>
                {asset.type && <div className="mt-1"><TypeBadge type={asset.type} /></div>}
              </div>
              <button type="button" onClick={() => { setAsset(null); setForm((current) => ({ ...current, type: '' })); }} aria-label="Trocar ativo" className="rounded-md p-1.5 text-muted hover:bg-soft hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <AssetSearch label="Ativo" placeholder="Digite o ticker (ex.: PETR4)" invalid={!!errors.assetId} onSelect={(selected) => {
              setAsset(selected);
              const typeOptions = allowedTypes(selected);
              setForm((current) => ({ ...current, type: typeOptions.length === 1 ? typeOptions[0].value : '' }));
              setErrors((current) => ({ ...current, assetId: undefined, type: undefined }));
            }} />
          )}
          {errors.assetId && <p className="mt-1.5 text-xs text-danger">{errors.assetId}</p>}
        </div>

        {accountsError ? (
          <Alert>{accountsError} <button type="button" onClick={onRetryAccounts} className="font-semibold underline">Tentar novamente</button></Alert>
        ) : accountsLoading ? (
          <div role="status" className="h-11 animate-pulse rounded-lg bg-soft" aria-label="Carregando corretoras" />
        ) : activeAccounts.length === 0 ? (
          <Alert>Você precisa de uma corretora ativa para registrar proventos. <Link to="/corretoras" className="font-semibold underline">Cadastrar corretora</Link></Alert>
        ) : (
          <SelectField label="Corretora" value={form.accountId} onChange={set('accountId')} error={errors.accountId}>
            <option value="">Selecione…</option>
            {activeAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
          </SelectField>
        )}

        <SelectField label="Tipo" value={form.type} onChange={set('type')} error={errors.type}>
          <option value="">Selecione…</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </SelectField>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Quantidade" inputMode="decimal" value={form.quantity} onChange={set('quantity')} error={errors.quantity} placeholder="100" />
          <Field label="Valor unitário (R$)" inputMode="decimal" value={form.unitAmount} onChange={set('unitAmount')} error={errors.unitAmount} placeholder="0,00" />
        </div>
        <Field label="Data de pagamento" type="date" value={form.paymentDate} onChange={set('paymentDate')} error={errors.paymentDate} />

        <div className="flex items-center justify-between rounded-lg bg-soft px-4 py-3 text-sm">
          <span className="text-muted">Total</span>
          <strong className="text-base tabular-nums">{totalAmount == null ? '—' : formatCurrency(totalAmount)}</strong>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={saving} disabled={accountsLoading || !!accountsError || activeAccounts.length === 0}>{dividend ? 'Salvar alterações' : 'Registrar provento'}</Button>
        </div>
      </form>
    </Modal>
  );
}
