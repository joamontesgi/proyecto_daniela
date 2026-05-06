import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth';
import {
  TOKEN_KEY,
  USER_KEY,
  extractErrorMessage,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const t = localStorage.getItem(TOKEN_KEY);
      if (!t) {
        setLoading(false);
        return;
      }
      try {
        const fresh = await authApi.me();
        if (!mounted) return;
        if (fresh?.user) {
          setUser(fresh.user);
          localStorage.setItem(USER_KEY, JSON.stringify(fresh.user));
        }
      } catch {
        if (!mounted) return;
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persistSession = (accessToken, userData) => {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const login = async (email, password) => {
    try {
      const data = await authApi.login({ email, password });
      persistSession(data.access_token, data.user);
      return { ok: true, user: data.user };
    } catch (e) {
      return { ok: false, message: extractErrorMessage(e, 'No se pudo iniciar sesión.') };
    }
  };

  const register = async (payload) => {
    try {
      const data = await authApi.register(payload);
      persistSession(data.access_token, data.user);
      return { ok: true, user: data.user };
    } catch (e) {
      return { ok: false, message: extractErrorMessage(e, 'No se pudo registrar el usuario.') };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      /* ignore */
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: !!token,
      isAdmin: user?.rol === 'administrador',
      isPaciente: user?.rol === 'paciente',
      login,
      register,
      logout,
    }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
