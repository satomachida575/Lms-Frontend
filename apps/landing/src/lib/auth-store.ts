'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, setTokens, clearTokens, loadTokensFromStorage } from '@lms/api-client';
import type { User } from '@lms/api-client';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ user: User; access_token: string; refresh_token: string }>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const data = await authApi.login(email, password);
          set({ user: data.user, accessToken: data.access_token, refreshToken: data.refresh_token });
          return data; // return full { user, access_token, refresh_token }
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        const { refreshToken } = get();
        if (refreshToken) {
          await authApi.logout(refreshToken).catch(() => {});
        }
        set({ user: null, accessToken: null, refreshToken: null });
      },

      fetchMe: async () => {
        loadTokensFromStorage();
        const res = await authApi.getMe();
        set({ user: res.data.data });
      },
    }),
    {
      name: 'lms-auth',
      partialize: (s) => ({ accessToken: s.accessToken, refreshToken: s.refreshToken, user: s.user }),
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken && state?.refreshToken) {
          setTokens(state.accessToken, state.refreshToken);
        }
      },
    },
  ),
);
