import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Em produção, configure EXPO_PUBLIC_API_URL no .env apontando para o domínio personalizado.
export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'https://api.geosphere.com.br'
).replace(/\/+$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@geosphere:token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function extrairMensagemErro(error, fallback = 'Erro ao conectar com o servidor.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'Tempo de resposta esgotado. Verifique sua conexão com a internet.';
  }
  if (!error.response) {
    return 'Falha de conexão com a rede. Verifique sua internet e tente novamente.';
  }
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    `Erro HTTP ${error.response.status}`
  );
}
