import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!tokenStore.get());

  const clear = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clear);
  }, [clear]);

  useEffect(() => {
    if (!tokenStore.get()) return;
    api('/user')
      .then((r) => setUser(r.data))
      .catch(clear)
      .finally(() => setLoading(false));
  }, [clear]);

  const login = async (email, password) => {
    const r = await api('/login', { method: 'POST', body: { email, password } });
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  };

  const register = async (form) => {
    const r = await api('/register', { method: 'POST', body: form });
    tokenStore.set(r.token);
    setUser(r.user);
    return r.user;
  };

  const logout = async () => {
    try { await api('/logout', { method: 'POST' }); } catch { /* token may already be invalid */ }
    clear();
  };

  const value = useMemo(
    () => ({ user, loading, login, register, logout, setUser }),
    [user, loading] // eslint-disable-line react-hooks/exhaustive-deps
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
