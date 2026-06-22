import { api, setTokens, clearTokens } from './client';
import type { ApiResponse, User } from './types';

export interface LoginResult {
  access_token: string;
  refresh_token: string;
  user: User;
}

export const authApi = {
  register: (body: { email: string; password: string; full_name: string }) =>
    api.post<ApiResponse<{ message: string }>>('/auth/register', body),

  verifyEmail: (token: string) =>
    api.post<ApiResponse<{ message: string }>>('/auth/verify-email', { token }),

  login: async (email: string, password: string, device_fingerprint?: string) => {
    const res = await api.post<ApiResponse<LoginResult>>('/auth/login', {
      email,
      password,
      device_fingerprint,
    });
    setTokens(res.data.data.access_token, res.data.data.refresh_token);
    return res.data.data;
  },

  logout: async (refresh_token: string) => {
    await api.post('/auth/logout', { refresh_token });
    clearTokens();
  },

  forgotPassword: (email: string) =>
    api.post<ApiResponse<{ message: string }>>('/auth/forgot-password', { email }),

  resetPassword: (token: string, new_password: string) =>
    api.post<ApiResponse<{ message: string }>>('/auth/reset-password', { token, new_password }),

  getMe: () => api.get<ApiResponse<User>>('/users/me'),

  updateMe: (body: { full_name?: string; avatar_url?: string }) =>
    api.patch<ApiResponse<User>>('/users/me', body),

  changePassword: (body: { current_password: string; new_password: string }) =>
    api.patch('/users/me/password', body),
};
