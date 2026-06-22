import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, setTokens, clearTokens, onRefreshFailed } from '@lms/api-client';
import type { User } from '@lms/api-client';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  initialized: boolean;
  logout: () => Promise<void>;
  init: () => Promise<void>;
}

const LANDING_URL = (import.meta as { env?: Record<string, string> }).env?.['VITE_LANDING_URL'] ?? 'http://localhost:3001';

export const useInstructorAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      initialized: false,

      init: async () => {
        // Token hand-off from Landing via URL params
        const urlParams = new URLSearchParams(window.location.search);
        const urlAccess = urlParams.get('access_token');
        const urlRefresh = urlParams.get('refresh_token');
        if (urlAccess && urlRefresh) {
          set({ accessToken: urlAccess, refreshToken: urlRefresh });
          const clean = new URL(window.location.href);
          clean.searchParams.delete('access_token');
          clean.searchParams.delete('refresh_token');
          window.history.replaceState({}, '', clean.toString());
        }

        const { accessToken, refreshToken } = get();
        if (accessToken && refreshToken) {
          setTokens(accessToken, refreshToken);
          onRefreshFailed(() => {
            clearTokens();
            set({ user: null, accessToken: null, refreshToken: null });
            window.location.href = `${LANDING_URL}/login`;
          });
          try {
            const res = await authApi.getMe();
            if (res.data.data.role !== 'INSTRUCTOR') throw new Error('forbidden');
            set({ user: res.data.data, initialized: true });
          } catch {
            clearTokens();
            set({ user: null, initialized: true });
            window.location.href = `${LANDING_URL}/login`;
          }
        } else {
          set({ initialized: true });
          window.location.href = `${LANDING_URL}/login`;
        }
      },

      logout: async () => {
        const { refreshToken } = get();
        if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
        clearTokens();
        set({ user: null, accessToken: null, refreshToken: null });
        window.location.href = LANDING_URL;
      },
    }),
    {
      name: 'lms-instructor-auth',
      partialize: (s) => ({ accessToken: s.accessToken, refreshToken: s.refreshToken, user: s.user }),
    },
  ),
);
