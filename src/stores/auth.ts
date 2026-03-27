/**
 * 认证状态管理 — 管理端
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserInfo } from '@/shared/types/platform'
import type { StoredTokens } from '@/shared/types/api'

interface AuthState {
  user: UserInfo | null
  tokens: StoredTokens | null
  loading: boolean
  error: string | null

  setAuth: (user: UserInfo, tokens: StoredTokens) => void
  updateTokens: (tokens: StoredTokens) => void
  logout: () => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  isAuthenticated: () => boolean
  getAccessToken: () => string | null
  isTokenExpiringSoon: () => boolean
  isAdmin: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      loading: false,
      error: null,

      setAuth: (user, tokens) => set({ user, tokens, error: null, loading: false }),
      updateTokens: (tokens) => set({ tokens }),
      logout: () => set({ user: null, tokens: null, error: null, loading: false }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error, loading: false }),

      isAuthenticated: () => {
        const { tokens } = get()
        if (!tokens) return false
        return tokens.expires_at > Date.now()
      },

      getAccessToken: () => {
        const { tokens } = get()
        return tokens?.access_token ?? null
      },

      isTokenExpiringSoon: () => {
        const { tokens } = get()
        if (!tokens) return false
        return tokens.expires_at - Date.now() < 5 * 60 * 1000
      },

      isAdmin: () => {
        const { user } = get()
        return (
          user?.roles?.some(
            (r) => (typeof r === 'string' ? r.toUpperCase() === 'ADMIN' : Number(r) === 3),
          ) ?? false
        )
      },
    }),
    {
      name: 'anemos-mgr-auth',
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
      }),
    },
  ),
)
