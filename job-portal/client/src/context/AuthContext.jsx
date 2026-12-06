import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api('/users/me').then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setReady(true));
  }, []);
  const login = ({ token, user }) => { 
    localStorage.setItem('token', token); 
    setUser(user); 
  };
  const logout = () => { 
    localStorage.removeItem('token'); 
    setUser(null); 
  };
  const updateUser = (data) => setUser(prev => ({ ...prev, ...data }));

  if (!ready) return null;
  return <AuthContext.Provider value={{ user, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}