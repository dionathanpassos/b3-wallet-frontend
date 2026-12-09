import { useEffect, useState } from 'react';
import { Alert, Button, Field, Modal } from '@/components/ui';
import { accountService } from '../services/accountService';
import { parseApiError } from '@/utils/errors';

export default function AccountFormModal({ open, account, onClose, onSaved }) {
  const editing = !!account;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(account?.name || '');
    setDescription(account?.description || '');
    setErrors({});
    setFormError('');
  }, [open, account]);

  async function onSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setErrors({ name: 'Informe o nome da corretora.' });
      return;
    }
    setErrors({});
    setFormError('');
    setSaving(true);
    try {
      const payload = { name: name.trim(), description: description.trim() };
      if (editing) await accountService.update(account.id, payload);
      else await accountService.create(payload);
      onSaved(editing ? 'Corretora atualizada.' : 'Corretora cadastrada.');
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar corretora' : 'Nova corretora'}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}
        <Field label="Nome" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} placeholder="Ex.: XP" autoFocus />
        <Field label="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} error={errors.description} placeholder="Ex.: XP Investimentos" />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={saving}>{editing ? 'Salvar alterações' : 'Cadastrar corretora'}</Button>
        </div>
      </form>
    </Modal>
  );
}
