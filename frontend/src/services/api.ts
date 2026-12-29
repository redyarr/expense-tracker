import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

interface ApiAuthHandlers {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

let authHandlers: ApiAuthHandlers = {
  getToken: () => null,
  onUnauthorized: () => {},
};

export function registerAuthHandlers(handlers: ApiAuthHandlers): void {
  authHandlers = handlers;
}

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

export const api = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authHandlers.getToken();

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? '';
    const isLoginRequest = requestUrl === '/login' || requestUrl.endsWith('/login');

    if (status === 401 && !isLoginRequest) {
      authHandlers.onUnauthorized();

      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  },
);
