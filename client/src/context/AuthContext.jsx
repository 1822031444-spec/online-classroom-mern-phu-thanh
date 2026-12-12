import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('learnhub_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('learnhub_token')));

  useEffect(() => {
    if (!localStorage.getItem('learnhub_token')) return setLoading(false);
    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem('learnhub_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('learnhub_token');
        localStorage.removeItem('learnhub_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem('learnhub_token', data.token);
    localStorage.setItem('learnhub_user', JSON.stringify(data.user));
    setUser(data.user);
  };
  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    saveSession(data);
    return data.user;
  };
  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    saveSession(data);
    return data.user;
  };
  const logout = () => {
    localStorage.removeItem('learnhub_token');
    localStorage.removeItem('learnhub_user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
