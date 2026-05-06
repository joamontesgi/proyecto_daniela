import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, API_PREFIX } from '../config';

export const TOKEN_STORAGE_KEY = '@salud_cardiaca:token';
export const USER_STORAGE_KEY = '@salud_cardiaca:user';

const api = axios.create({
  baseURL: `${API_BASE_URL}${API_PREFIX}`,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Convierte un error de axios en un mensaje legible para el usuario.
 */
export function extractErrorMessage(error, fallback = 'Ocurrió un error inesperado.') {
  if (!error) return fallback;
  const data = error.response?.data;

  if (data?.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first.length) return first[0];
  }
  if (typeof data?.message === 'string') return data.message;
  if (typeof error.message === 'string') return error.message;
  return fallback;
}

export default api;
