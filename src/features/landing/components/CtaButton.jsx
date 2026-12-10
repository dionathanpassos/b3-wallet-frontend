import { useAuth } from '@/context/AuthContext';
import LinkButton from './LinkButton';

export default function CtaButton({ variant = 'primary', size = 'md', className = '' }) {
  const { user } = useAuth();
  return user
    ? <LinkButton to="/inicio" variant={variant} size={size} className={className}>Abrir plataforma</LinkButton>
    : <LinkButton to="/cadastro" variant={variant} size={size} className={className}>Criar conta</LinkButton>;
}
