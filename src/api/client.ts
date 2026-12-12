import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000/api';
const TOKEN_KEY = 'nvq_token';

export const tokenStore = {
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  set: (t: string) => SecureStore.setItemAsync(TOKEN_KEY, t),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

api.interceptors.request.use(async (config) => {
  const token = await tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Lets AuthContext log the user out when the server says the token is no longer valid.
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const url: string = error.config?.url || '';
    const isAuthCall =
      url.startsWith('/auth/login') || url.startsWith('/auth/register') || url.startsWith('/auth/google');
    if (error.response?.status === 401 && !isAuthCall && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  }
);

export const errorMessage = (e: unknown): string => {
  if (axios.isAxiosError(e)) {
    return (e.response?.data as { message?: string } | undefined)?.message ||
      (e.code === 'ECONNABORTED' ? 'Request timed out' : e.message);
  }
  return e instanceof Error ? e.message : 'Something went wrong';
};

export default api;
