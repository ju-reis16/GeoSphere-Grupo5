import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, extrairMensagemErro } from '../services/api';

const AuthContext = createContext({});

const TOKEN_KEY = '@geosphere:token';
const USER_KEY = '@geosphere:user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    async function restaurarSessao() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } catch {
        await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
      } finally {
        setLoadingSession(false);
      }
    }
    restaurarSessao();
  }, []);

  async function signIn(email, password) {
    try {
      const response = await api.post('/api/login', { email, password });
      const { token: novoToken, usuario } = response.data;

      await AsyncStorage.setItem(TOKEN_KEY, novoToken);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(usuario));

      setToken(novoToken);
      setUser(usuario);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        message: extrairMensagemErro(error, 'Não foi possível realizar o login.'),
      };
    }
  }

  async function signOut() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        signed: Boolean(token),
        loadingSession,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
