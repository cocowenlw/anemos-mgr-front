import { useCallback } from 'react'
import { useAuthStore } from '@/stores/auth'

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const tokens = useAuthStore((s) => s.tokens)
  const loading = useAuthStore((s) => s.loading)
  const error = useAuthStore((s) => s.error)
  const setAuth = useAuthStore((s) => s.setAuth)
  const logoutAction = useAuthStore((s) => s.logout)
  const setLoading = useAuthStore((s) => s.setLoading)
  const setError = useAuthStore((s) => s.setError)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const isAdmin = useAuthStore((s) => s.isAdmin)

  const logout = useCallback(() => {
    logoutAction()
  }, [logoutAction])

  return {
    user,
    tokens,
    loading,
    error,
    isAuthenticated: isAuthenticated(),
    isAdmin: isAdmin(),
    setAuth,
    logout,
    setLoading,
    setError,
  }
}
