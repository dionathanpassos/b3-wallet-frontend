import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { Alert, Button, Field } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { parseApiError } from '@/utils/errors';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'Informe seu nome.';
    if (!form.lastName.trim()) errs.lastName = 'Informe seu sobrenome.';
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Informe um e-mail válido.';
    if (form.password.length < 8) errs.password = 'A senha deve ter no mínimo 8 caracteres.';
    if (form.confirm !== form.password) errs.confirm = 'As senhas não coincidem.';
    return errs;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const email = form.email.trim();
      await register({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), email, password: form.password });
      navigate('/login', { replace: true, state: { registered: true, email } });
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Crie sua conta"
      subtitle="Leva menos de um minuto para começar a organizar seus investimentos."
      note="Seus investimentos em um só lugar."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && <Alert>{formError}</Alert>}

        <div className="grid grid-cols-2 gap-4">
          <Field tinted label="Nome" autoComplete="given-name" value={form.firstName} onChange={set('firstName')} error={errors.firstName} />
          <Field tinted label="Sobrenome" autoComplete="family-name" value={form.lastName} onChange={set('lastName')} error={errors.lastName} />
        </div>
        <Field tinted label="E-mail" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="voce@email.com" />
        <Field
          label="Senha"
          type={show ? 'text' : 'password'}
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
          hint="Mínimo de 8 caracteres."
          trailing={
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Ocultar senha' : 'Mostrar senha'} className="rounded-md p-2 text-muted hover:text-ink">
              {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          }
        />
        <Field tinted label="Confirmar senha" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        <Button type="submit" loading={loading} className="h-12 w-full">Criar conta <ArrowRight className="h-4 w-4" /></Button>
      </form>
    </AuthShell>
  );
}
