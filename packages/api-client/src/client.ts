import axios, { AxiosInstance, AxiosError } from 'axios';

// Supports both Next.js (NEXT_PUBLIC_*) and Vite (VITE_*) environments
const API_BASE: string = (
  (typeof process !== 'undefined' && (process.env as Record<string, string | undefined>)['NEXT_PUBLIC_API_URL'])
  || (typeof import.meta !== 'undefined' && (import.meta as { env?: Record<string, string | undefined> }).env?.['VITE_API_URL'])
  || 'http://localhost:3000/v1'
);

let _accessToken: string | null = null;
let _refreshToken: string | null = null;
let _onRefreshFailed: (() => void) | null = null;

export function setTokens(access: string, refresh: string) {
  _accessToken = access;
  _refreshToken = refresh;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
  }
}

export function clearTokens() {
  _accessToken = null;
  _refreshToken = null;
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }
}

export function loadTokensFromStorage() {
  if (typeof localStorage !== 'undefined') {
    _accessToken = localStorage.getItem('access_token');
    _refreshToken = localStorage.getItem('refresh_token');
  }
}

export function onRefreshFailed(cb: () => void) {
  _onRefreshFailed = cb;
}

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`;
  }
  return config;
});

let _refreshingPromise: Promise<string> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as typeof error.config & { _retry?: boolean };
    if (error.response?.status === 401 && !original?._retry && _refreshToken) {
      original._retry = true;
      if (!_refreshingPromise) {
        _refreshingPromise = axios
          .post(`${API_BASE}/auth/refresh`, { refresh_token: _refreshToken })
          .then((r) => {
            const newAccess = r.data.data.access_token;
            _accessToken = newAccess;
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem('access_token', newAccess);
            }
            return newAccess;
          })
          .catch(() => {
            clearTokens();
            _onRefreshFailed?.();
            return Promise.reject(error);
          })
          .finally(() => { _refreshingPromise = null; });
      }
      const newAccess = await _refreshingPromise;
      if (original) original.headers = { ...original.headers, Authorization: `Bearer ${newAccess}` };
      return api(original!);
    }
    return Promise.reject(error);
  },
);
