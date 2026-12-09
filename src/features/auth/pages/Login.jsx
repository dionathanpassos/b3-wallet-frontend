import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { Alert, Button, Field } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { parseApiError } from '@/utils/errors';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(email.trim())) errs.email = 'Informe um e-mail válido.';
    if (!password) errs.password = 'Informe sua senha.';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from?.pathname || '/inicio', { replace: true });
    } catch (err) {
      const { message, fieldErrors, status } = parseApiError(err);
      if (import.meta.env.DEV) console.error('Falha no login:', err);
      if (status === 401) setFormError('E-mail ou senha incorretos.');
      else if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(import.meta.env.DEV && status ? `${message} (HTTP ${status})` : message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Bem-vindo de volta"
      subtitle="Acesse sua área para acompanhar seus investimentos."
      note="Acesso à sua área de investimentos."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {location.state?.registered && <Alert type="success">Conta criada! Entre com seu e-mail e senha.</Alert>}
        {formError && <Alert>{formError}</Alert>}

        <Field tinted label="E-mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="voce@email.com" />
        <Field
          label="Senha"
          type={show ? 'text' : 'password'}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          trailing={
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Ocultar senha' : 'Mostrar senha'} className="rounded-md p-2 text-muted hover:text-ink">
              {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          }
        />
        <Button type="submit" loading={loading} className="h-12 w-full">Entrar na conta <ArrowRight className="h-4 w-4" /></Button>
      </form>
    </AuthShell>
  );
}
