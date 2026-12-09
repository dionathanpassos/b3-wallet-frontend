import Logo from './Logo';

// Tela de carregamento (restauração de sessão e carregamento de rotas)
export default function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas" role="status" aria-label="Carregando">
      <Logo />
    </div>
  );
}
