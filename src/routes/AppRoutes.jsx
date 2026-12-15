import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Splash } from '@/components/ui';
import { GuestRoute, ProtectedRoute } from './RouteGuards';

// Cada tela é carregada sob demanda (code splitting).
const Login = lazy(() => import('@/features/auth/pages/Login'));
const Register = lazy(() => import('@/features/auth/pages/Register'));
const Landing = lazy(() => import('@/features/landing/pages/Landing'));
const Dashboard = lazy(() => import('@/features/dashboard/pages/Dashboard'));
const Portfolio = lazy(() => import('@/features/portfolio/pages/Portfolio'));
const Accounts = lazy(() => import('@/features/accounts/pages/Accounts'));
const Assets = lazy(() => import('@/features/assets/pages/Assets'));
const AssetDetail = lazy(() => import('@/features/assets/pages/AssetDetail'));
const Transactions = lazy(() => import('@/features/transactions/pages/Transactions'));
const Dividends = lazy(() => import('@/features/dividends/pages/Dividends'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Splash />}>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/inicio" element={<Dashboard />} />
            <Route path="/carteira" element={<Portfolio />} />
            <Route path="/corretoras" element={<Accounts />} />
            <Route path="/ativos" element={<Assets />} />
            <Route path="/ativos/:ticker" element={<AssetDetail />} />
            <Route path="/transacoes" element={<Transactions />} />
            <Route path="/proventos" element={<Dividends />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
