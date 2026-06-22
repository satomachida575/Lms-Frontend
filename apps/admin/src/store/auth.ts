import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, setTokens, clearTokens, onRefreshFailed } from '@lms/api-client';
import type { User } from '@lms/api-client';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  init: () => Promise<void>;
}

export const useAdminAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      initialized: false,

      login: async (email, password) => {
        const data = await authApi.login(email, password);
        if (data.user.role !== 'ADMIN') {
          clearTokens();
          throw new Error('ERR_FORBIDDEN');
        }
        set({ user: data.user, accessToken: data.access_token, refreshToken: data.refresh_token });
      },

      logout: async () => {
        const { refreshToken } = get();
        if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
        clearTokens();
        set({ user: null, accessToken: null, refreshToken: null });
      },

      init: async () => {
        const { accessToken, refreshToken } = get();
        if (accessToken && refreshToken) {
          setTokens(accessToken, refreshToken);
          onRefreshFailed(() => {
            clearTokens();
            set({ user: null, accessToken: null, refreshToken: null, initialized: true });
          });
          try {
            const res = await authApi.getMe();
            if (res.data.data.role !== 'ADMIN') throw new Error('forbidden');
            set({ user: res.data.data, initialized: true });
          } catch {
            clearTokens();
            set({ user: null, initialized: true });
          }
        } else {
          set({ initialized: true });
        }
      },
    }),
    {
      name: 'lms-admin-auth',
      partialize: (s) => ({ accessToken: s.accessToken, refreshToken: s.refreshToken, user: s.user }),
    },
  ),
);
