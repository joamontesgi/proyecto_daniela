import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';
import {
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  extractErrorMessage,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_STORAGE_KEY),
          AsyncStorage.getItem(USER_STORAGE_KEY),
        ]);

        if (savedToken) {
          setToken(savedToken);
          if (savedUser) setUser(JSON.parse(savedUser));

          try {
            const fresh = await authApi.me();
            if (fresh?.user) {
              setUser(fresh.user);
              await AsyncStorage.setItem(
                USER_STORAGE_KEY,
                JSON.stringify(fresh.user),
              );
            }
          } catch (_e) {
            await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
            setToken(null);
            setUser(null);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistSession = async (accessToken, userData) => {
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const login = async (email, password) => {
    try {
      const data = await authApi.login({ email, password });
      await persistSession(data.access_token, data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'No se pudo iniciar sesión.') };
    }
  };

  const register = async (payload) => {
    try {
      const data = await authApi.register(payload);
      await persistSession(data.access_token, data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'No se pudo registrar el usuario.') };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (_e) {
    }
    await AsyncStorage.multiRemove([TOKEN_STORAGE_KEY, USER_STORAGE_KEY]);
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const fresh = await authApi.me();
      if (fresh?.user) {
        setUser(fresh.user);
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(fresh.user));
      }
    } catch (_e) {}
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
      refreshUser,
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
