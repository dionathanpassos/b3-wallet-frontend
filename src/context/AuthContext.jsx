import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, refreshAccessToken, setAccessToken, setAuthFailureHandler } from '@/services/api';
import { userFromToken } from '@/utils/jwt';

const AuthContext = createContext(null);
const PROFILE_KEY = 'investtrack-profile';

// Nome/e-mail (não sensíveis) guardados só para exibir o usuário depois de recarregar a página,
// enquanto o token não trouxer esses dados.
const readProfile = () => {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; } catch { return {}; }
};
const saveProfile = (profile) => {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch { /* ignore */ }
};
const clearProfile = () => {
  try { localStorage.removeItem(PROFILE_KEY); } catch { /* ignore */ }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ao abrir o app, tenta restaurar a sessão usando o cookie de refresh.
  useEffect(() => {
    setAuthFailureHandler(() => setUser(null));
    let active = true;
    refreshAccessToken()
      .then((token) => { if (active) setUser(userFromToken(token, readProfile())); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.accessToken);

    // Só reaproveita o perfil guardado se for do mesmo e-mail (ex.: acabou de se cadastrar).
    const stored = readProfile();
    const sameUser = stored.email?.toLowerCase() === email.toLowerCase();
    const next = userFromToken(data.accessToken, { email, ...(sameUser ? stored : {}) });
    saveProfile({ email: next.email, firstName: next.firstName, lastName: next.lastName });
    setUser(next);
  }, []);

  const register = useCallback(async (payload) => {
    const response = await api.post('/auth/register', payload);
    saveProfile({ email: payload.email, firstName: payload.firstName, lastName: payload.lastName });
    return response;
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch { /* o cookie expira de qualquer forma */ }
    setAccessToken(null);
    clearProfile();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
